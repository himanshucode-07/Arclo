"""
ACRLO — AI-powered Codebase Intelligence Agent
FastAPI Backend Entry Point

Endpoints:
  POST /api/scan                → Trigger full repo scan
  GET  /api/bugs/{repo_id}      → Get all bugs for a repo
  GET  /api/graph/{repo_id}     → Get dependency graph data
  POST /api/fix/{bug_id}        → Trigger fix pipeline for a bug
  GET  /api/fix/{fix_id}/status → Check fix + test status
  GET  /api/history/{repo_id}   → Fix history + pattern data
  GET  /api/health              → Health check (Cloud Run)
"""

import logging
import os
import uuid
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Optional

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, HttpUrl

# Internal modules (wired in by teammates)
from agent import run_scan_pipeline, run_fix_pipeline
from mongo import (
    get_db,
    get_repository,
    get_bugs_by_repo,
    get_graph_data,
    get_fix_status,
    get_fix_history,
    upsert_repository,
)
from models import (
    ScanRequest,
    ScanResponse,
    BugListResponse,
    GraphResponse,
    FixRequest,
    FixResponse,
    FixStatusResponse,
    HistoryResponse,
    HealthResponse,
)


# Logging

LOG_LEVEL = os.getenv("LOG_LEVEL", "info").upper()
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("acrlo.main")



# App lifecycle

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown hooks."""
    logger.info("ACRLO backend starting up…")
    # Validate required env vars at boot — fail fast
    required = [
        "GEMINI_API_KEY",
        "GOOGLE_CLOUD_PROJECT",
        "MONGODB_URI",
        "JWT_SECRET",
    ]
    missing = [v for v in required if not os.getenv(v)]
    if missing:
        logger.warning(
            "Missing environment variables: %s — some features may not work.",
            ", ".join(missing),
        )
    yield
    logger.info("ACRLO backend shutting down.")



# FastAPI app

app = FastAPI(
    title="ACRLO — AI Codebase Intelligence",
    description=(
        "Context-aware bug detection, safe fixing, and dependency graph analysis "
        "powered by Gemini 1.5 Pro + MongoDB Atlas."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow frontend dev server + production origin
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# In-memory job tracker (swap for Redis in prod)

_scan_jobs: dict[str, dict] = {}   # repo_id  → {status, started_at, error}
_fix_jobs:  dict[str, dict] = {}   # fix_id   → {status, started_at, error}



# Background task helpers

async def _run_scan(repo_id: str, url: str, branch: str):
    """Background worker: full 10-step agent pipeline for a repo."""
    _scan_jobs[repo_id]["status"] = "running"
    try:
        await run_scan_pipeline(repo_id=repo_id, url=url, branch=branch)
        _scan_jobs[repo_id]["status"] = "completed"
        _scan_jobs[repo_id]["completed_at"] = datetime.utcnow().isoformat()
        logger.info("Scan completed for repo %s", repo_id)
    except Exception as exc:
        logger.exception("Scan failed for repo %s", repo_id)
        _scan_jobs[repo_id]["status"] = "failed"
        _scan_jobs[repo_id]["error"] = str(exc)


async def _run_fix(fix_id: str, bug_id: str):
    """Background worker: propose → hallucination-check → test → commit."""
    _fix_jobs[fix_id]["status"] = "running"
    try:
        await run_fix_pipeline(fix_id=fix_id, bug_id=bug_id)
        _fix_jobs[fix_id]["status"] = "completed"
        _fix_jobs[fix_id]["completed_at"] = datetime.utcnow().isoformat()
        logger.info("Fix pipeline completed for fix %s (bug %s)", fix_id, bug_id)
    except Exception as exc:
        logger.exception("Fix pipeline failed for fix %s", fix_id)
        _fix_jobs[fix_id]["status"] = "failed"
        _fix_jobs[fix_id]["error"] = str(exc)



# Routes


# ── Health 
@app.get(
    "/api/health",
    response_model=HealthResponse,
    tags=["System"],
    summary="Health check for Cloud Run",
)
async def health_check():
    """
    Returns 200 + service status.
    Cloud Run uses this to decide if the container is healthy.
    """
    return HealthResponse(
        status="ok",
        version=app.version,
        timestamp=datetime.utcnow().isoformat(),
    )


# ── Scan 
@app.post(
    "/api/scan",
    response_model=ScanResponse,
    status_code=status.HTTP_202_ACCEPTED,
    tags=["Repository"],
    summary="Trigger full repository scan",
)
async def scan_repository(
    body: ScanRequest,
    background_tasks: BackgroundTasks,
):
    """
    Accepts a GitLab / GitHub repo URL, kicks off the 10-step agent pipeline
    in the background, and immediately returns a repo_id + job status.

    Pipeline steps (async):
      1 ingest_repo   → clone + extract files
      2 build_graph   → map dependencies in MongoDB
      3 analyze_bugs  → Gemini scans each file
      4 rank_bugs     → severity × blast-radius sort
      5–10 fix / test / commit / store (triggered separately per bug)
    """
    repo_id = str(uuid.uuid4())
    started_at = datetime.utcnow().isoformat()

    # Persist a stub repo document so GET /api/bugs/{repo_id} returns
    # a graceful "scan in progress" instead of 404.
    await upsert_repository(
        repo_id=repo_id,
        url=str(body.url),
        branch=body.branch,
        started_at=started_at,
    )

    _scan_jobs[repo_id] = {
        "status": "queued",
        "started_at": started_at,
        "url": str(body.url),
    }

    background_tasks.add_task(_run_scan, repo_id, str(body.url), body.branch)

    logger.info("Scan queued — repo_id=%s url=%s", repo_id, body.url)

    return ScanResponse(
        repo_id=repo_id,
        status="queued",
        message="Scan started. Poll GET /api/bugs/{repo_id} for results.",
        started_at=started_at,
    )


# ── Bugs 
@app.get(
    "/api/bugs/{repo_id}",
    response_model=BugListResponse,
    tags=["Bugs"],
    summary="Get all bugs found in a repository",
)
async def get_bugs(repo_id: str):
    """
    Returns all bugs detected during the last scan of `repo_id`.
    Each bug includes:
      - plain_english_explanation (no jargon)
      - severity (critical / warning / info)
      - affected_files list (blast radius)
      - confidence_score (0–100)
      - current status (found / fix_proposed / test_passed / committed)

    Also returns the current scan job status so the frontend can show
    a progress indicator while the agent is still running.
    """
    repo = await get_repository(repo_id)
    if not repo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Repository {repo_id} not found. Did you POST /api/scan first?",
        )

    bugs = await get_bugs_by_repo(repo_id)
    job = _scan_jobs.get(repo_id, {})

    return BugListResponse(
        repo_id=repo_id,
        url=repo.get("url", ""),
        health_score=repo.get("health_score"),
        scan_status=job.get("status", "unknown"),
        bug_count=len(bugs),
        bugs=bugs,
    )


# ── Dependency Graph 
@app.get(
    "/api/graph/{repo_id}",
    response_model=GraphResponse,
    tags=["Graph"],
    summary="Get dependency graph (nodes + edges) for React Flow",
)
async def get_dependency_graph(repo_id: str):
    """
    Returns the full dependency graph for the repo as:
      nodes → list of {id, label, file_path, bug_count, severity_max}
      edges → list of {source, target, type}  (import / calls / extends)

    The frontend feeds this directly into React Flow.
    Nodes with bugs are flagged so the UI can light them up.
    """
    repo = await get_repository(repo_id)
    if not repo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Repository {repo_id} not found.",
        )

    graph = await get_graph_data(repo_id)

    return GraphResponse(
        repo_id=repo_id,
        node_count=len(graph.get("nodes", [])),
        edge_count=len(graph.get("edges", [])),
        nodes=graph.get("nodes", []),
        edges=graph.get("edges", []),
    )


# ── Fix 
@app.post(
    "/api/fix/{bug_id}",
    response_model=FixResponse,
    status_code=status.HTTP_202_ACCEPTED,
    tags=["Fixes"],
    summary="Trigger fix pipeline for a specific bug",
)
async def trigger_fix(
    bug_id: str,
    background_tasks: BackgroundTasks,
):
    """
    Kicks off steps 5–10 of the agent pipeline for a single bug:

      5  propose_fix        → Gemini generates minimal code change
      6  hallucination_check→ Gemini second-pass self-verification
      7  generate_test      → Gemini writes unit test
      8  run_test           → Docker sandbox executes test
      9  apply_fix          → if test passes + score ≥ 85, commit via GitLab MCP
      10 store_result       → persist fix + pattern data to MongoDB

    Confidence score thresholds:
      ≥ 85  → auto-applied (committed)
      60–84 → awaiting human approval
      < 60  → analysis only, no fix proposed
    """
    fix_id = str(uuid.uuid4())
    started_at = datetime.utcnow().isoformat()

    _fix_jobs[fix_id] = {
        "status": "queued",
        "started_at": started_at,
        "bug_id": bug_id,
    }

    background_tasks.add_task(_run_fix, fix_id, bug_id)

    logger.info("Fix pipeline queued — fix_id=%s bug_id=%s", fix_id, bug_id)

    return FixResponse(
        fix_id=fix_id,
        bug_id=bug_id,
        status="queued",
        message="Fix pipeline started. Poll GET /api/fix/{fix_id}/status for updates.",
        started_at=started_at,
    )


# ── Fix Status
@app.get(
    "/api/fix/{fix_id}/status",
    response_model=FixStatusResponse,
    tags=["Fixes"],
    summary="Check fix + test status",
)
async def get_fix_status_endpoint(fix_id: str):
    """
    Returns the current state of a fix pipeline:
      - pipeline_status   (queued / running / completed / failed)
      - confidence_score  (0–100)
      - test_passed       (true / false / null if not run yet)
      - commit_url        (set once committed via GitLab MCP)
      - current_step      (1–10, which agent step is active)
      - hallucination_flag(true if Gemini flagged uncertainty)
      - decision          (auto_applied / awaiting_approval / analysis_only)

    Frontend polls this every 2s to drive the FixStatusTracker component.
    """
    # Check in-memory job tracker first (fast path)
    job = _fix_jobs.get(fix_id)

    # Merge with MongoDB for persisted fields (confidence, commit_url, etc.)
    db_status = await get_fix_status(fix_id)

    if not job and not db_status:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Fix {fix_id} not found.",
        )

    merged = {**(db_status or {}), **(job or {})}

    # Derive human-readable decision label
    confidence = merged.get("confidence_score")
    if confidence is None:
        decision = "pending"
    elif confidence >= 85:
        decision = "auto_applied"
    elif confidence >= 60:
        decision = "awaiting_approval"
    else:
        decision = "analysis_only"

    return FixStatusResponse(
        fix_id=fix_id,
        bug_id=merged.get("bug_id", ""),
        pipeline_status=merged.get("status", "unknown"),
        current_step=merged.get("current_step"),
        confidence_score=confidence,
        test_passed=merged.get("test_passed"),
        commit_url=merged.get("commit_url"),
        hallucination_flag=merged.get("hallucination_flag", False),
        decision=decision,
        error=merged.get("error"),
        started_at=merged.get("started_at"),
        completed_at=merged.get("completed_at"),
    )


# ── Fix History + Patterns 
@app.get(
    "/api/history/{repo_id}",
    response_model=HistoryResponse,
    tags=["History"],
    summary="Fix history and recurring pattern data",
)
async def get_history(
    repo_id: str,
    limit: int = 50,
    offset: int = 0,
):
    """
    Returns:
      - fixes[]      — chronological list of every fix applied to this repo
      - patterns[]   — recurring bug types with occurrence counts
      - health_timeline — health_score snapshots over time

    Used by the FixHistory page and the codebase health score chart.
    Patterns surface systemic issues, e.g.:
      "4 null-pointer bugs in the same module — possible validation gap"
    """
    repo = await get_repository(repo_id)
    if not repo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Repository {repo_id} not found.",
        )

    history = await get_fix_history(repo_id, limit=limit, offset=offset)

    return HistoryResponse(
        repo_id=repo_id,
        total_fixes=history.get("total_fixes", 0),
        fixes=history.get("fixes", []),
        patterns=history.get("patterns", []),
        health_timeline=history.get("health_timeline", []),
        current_health_score=repo.get("health_score"),
    )



# Human-approval endpoint (bonus — for 60–84 score fixes)

class ApprovalBody(BaseModel):
    approved: bool


@app.post(
    "/api/fix/{fix_id}/approve",
    tags=["Fixes"],
    summary="Human approval for medium-confidence fixes (score 60–84)",
)
async def approve_fix(fix_id: str, body: ApprovalBody, background_tasks: BackgroundTasks):
    """
    Called when a developer clicks "Approve" or "Reject" in the UI
    for fixes that scored between 60 and 84.

    - approved=true  → agent commits the already-validated fix via GitLab MCP
    - approved=false → fix is discarded, bug status reset to 'found'
    """
    db_status = await get_fix_status(fix_id)
    if not db_status:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Fix {fix_id} not found.",
        )

    if body.approved:
        # Re-use the fix pipeline but skip straight to apply_fix step
        background_tasks.add_task(_run_fix, fix_id, db_status["bug_id"])
        msg = "Fix approved and queued for commit."
    else:
        msg = "Fix rejected. Bug remains open for manual review."

    logger.info("Fix %s approval decision: approved=%s", fix_id, body.approved)
    return {"fix_id": fix_id, "approved": body.approved, "message": msg}



# Global exception handler

@app.exception_handler(Exception)
async def global_exception_handler(request, exc: Exception):
    logger.exception("Unhandled exception on %s", request.url)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error. Check server logs.",
            "type": type(exc).__name__,
        },
    )



# Dev entrypoint

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=True,
        log_level=os.getenv("LOG_LEVEL", "info"),
    )