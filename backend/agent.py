"""
agent.py — ACRLO 10-Step Orchestration Pipeline
Google Cloud Agent Builder pattern implemented in FastAPI-native async Python.

Pipeline:
  1. ingest_repo      → clone repo, read all files, extract symbols
  2. build_graph      → map dependencies, store nodes/edges in MongoDB
  3. analyze_bugs     → Gemini scans each file for issues
  4. rank_bugs        → sort by severity + blast radius
  5. propose_fix      → Gemini generates minimal targeted fix
  6. hallucination_check → Gemini second-pass self-verification
  7. generate_test    → Gemini writes unit test for the fix
  8. run_test         → Docker sandbox executes the test
  9. apply_fix        → if test passes, commit via GitLab MCP
  10. store_result    → persist everything to MongoDB Atlas
"""

from __future__ import annotations

import asyncio
import logging
import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Any

from pydantic import BaseModel

# Internal module imports (same package)
from gemini import (
    scan_file_for_bugs,
    propose_minimal_fix,
    generate_unit_test,
    hallucination_self_check,
)
from graph import DependencyGraphBuilder
from hallucination import ConfidenceScorer
from sandbox import DockerSandbox
from gitlab_mcp import GitLabMCPClient
from mongo import MongoStore
from models import (
    BugSeverity,
    BugStatus,
    BugDocument,
    FixDocument,
    PatternDocument,
    RepositoryDocument,
    FileDocument,
    DependencyDocument,
)

logger = logging.getLogger("acrlo.agent")


class PipelineStep(str, Enum):
    INGEST_REPO       = "ingest_repo"
    BUILD_GRAPH       = "build_graph"
    ANALYZE_BUGS      = "analyze_bugs"
    RANK_BUGS         = "rank_bugs"
    PROPOSE_FIX       = "propose_fix"
    HALLUCINATION_CHK = "hallucination_check"
    GENERATE_TEST     = "generate_test"
    RUN_TEST          = "run_test"
    APPLY_FIX         = "apply_fix"
    STORE_RESULT      = "store_result"


class StepStatus(str, Enum):
    PENDING  = "pending"
    RUNNING  = "running"
    DONE     = "done"
    SKIPPED  = "skipped"
    FAILED   = "failed"


class PipelineState(BaseModel):
    """Mutable state threaded through every pipeline step."""

    repo_id: str
    repo_url: str
    steps: dict[str, str] = {}          # step_name → StepStatus
    files: list[dict]     = []          # raw file dicts from ingestion
    graph_data: dict      = {}          # nodes + edges
    bugs: list[dict]      = []          # raw bug dicts from Gemini
    ranked_bugs: list[dict] = []
    current_bug: dict | None = None     # populated during fix loop
    fix: dict | None      = None
    confidence: float     = 0.0
    hallucination_passed: bool = False
    test_code: str        = ""
    test_passed: bool     = False
    commit_url: str       = ""
    error: str            = ""
    started_at: datetime  = datetime.now(timezone.utc)
    finished_at: datetime | None = None

    class Config:
        arbitrary_types_allowed = True


# ---------------------------------------------------------------------------
# Agent orchestrator
# ---------------------------------------------------------------------------

class ACRLOAgent:
    """
    Runs the full 10-step codebase intelligence pipeline for a given repo.

    Usage:
        agent = ACRLOAgent(mongo=store, gitlab=gitlab_client, sandbox=sandbox)
        state = await agent.run_full_scan(repo_url="https://gitlab.com/org/repo")
    """

    def __init__(
        self,
        mongo: MongoStore,
        gitlab: GitLabMCPClient,
        sandbox: DockerSandbox,
    ) -> None:
        self.mongo   = mongo
        self.gitlab  = gitlab
        self.sandbox = sandbox
        self.graph_builder   = DependencyGraphBuilder()
        self.confidence_scorer = ConfidenceScorer()

    # ------------------------------------------------------------------
    # Public entry points
    # ------------------------------------------------------------------

    async def run_full_scan(self, repo_url: str) -> PipelineState:
        """
        Entry point called by POST /api/scan.
        Runs steps 1-4 (ingest → build graph → analyze bugs → rank bugs).
        Returns state with all bugs ranked and ready for fix requests.
        """
        repo_id = str(uuid.uuid4())
        state = PipelineState(
            repo_id=repo_id,
            repo_url=repo_url,
            steps={s.value: StepStatus.PENDING for s in PipelineStep},
        )

        try:
            state = await self._step_ingest_repo(state)
            state = await self._step_build_graph(state)
            state = await self._step_analyze_bugs(state)
            state = await self._step_rank_bugs(state)
        except Exception as exc:
            logger.exception("Full scan failed for %s", repo_url)
            state.error = str(exc)

        state.finished_at = datetime.now(timezone.utc)
        return state

    async def run_fix_pipeline(self, repo_id: str, bug_id: str) -> PipelineState:
        """
        Entry point called by POST /api/fix/{bug_id}.
        Runs steps 5-10 for a specific bug.
        """
        # Reload state from mongo — repo must have been scanned already
        repo_doc = await self.mongo.get_repository(repo_id)
        bug_doc  = await self.mongo.get_bug(bug_id)

        if not repo_doc or not bug_doc:
            raise ValueError(f"repo_id={repo_id} or bug_id={bug_id} not found in MongoDB")

        graph_data = await self.mongo.get_graph(repo_id)

        state = PipelineState(
            repo_id=repo_id,
            repo_url=repo_doc["url"],
            graph_data=graph_data or {},
            current_bug=bug_doc,
            steps={s.value: StepStatus.PENDING for s in PipelineStep},
        )

        # Mark scan steps as already done
        for step in [
            PipelineStep.INGEST_REPO,
            PipelineStep.BUILD_GRAPH,
            PipelineStep.ANALYZE_BUGS,
            PipelineStep.RANK_BUGS,
        ]:
            state.steps[step.value] = StepStatus.SKIPPED

        try:
            state = await self._step_propose_fix(state)
            state = await self._step_hallucination_check(state)
            state = await self._step_generate_test(state)
            state = await self._step_run_test(state)
            state = await self._step_apply_fix(state)
            state = await self._step_store_result(state)
        except Exception as exc:
            logger.exception("Fix pipeline failed for bug_id=%s", bug_id)
            state.error = str(exc)

        state.finished_at = datetime.now(timezone.utc)
        return state

    # ------------------------------------------------------------------
    # Step 1 — ingest_repo
    # ------------------------------------------------------------------

    async def _step_ingest_repo(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.INGEST_REPO, StepStatus.RUNNING)
        logger.info("[Step 1] Ingesting repo: %s", state.repo_url)

        # Clone repo and stream back file metadata via GitLab MCP
        raw_files: list[dict] = await self.gitlab.list_repo_files(state.repo_url)

        enriched: list[dict] = []
        for f in raw_files:
            try:
                content = await self.gitlab.get_file_content(
                    state.repo_url, f["path"]
                )
                enriched.append(
                    {
                        "file_id"       : str(uuid.uuid4()),
                        "repo_id"       : state.repo_id,
                        "path"          : f["path"],
                        "content"       : content,
                        "language"      : _detect_language(f["path"]),
                        "last_modified" : f.get("last_modified", datetime.now(timezone.utc).isoformat()),
                        "embedding"     : None,  # filled async by mongo vector indexer
                    }
                )
            except Exception as exc:
                logger.warning("Skipping file %s — %s", f["path"], exc)

        # Persist repo record
        repo_doc = RepositoryDocument(
            repo_id      = state.repo_id,
            url          = state.repo_url,
            language     = _dominant_language(enriched),
            last_scanned = datetime.now(timezone.utc),
            health_score = 0,
        )
        await self.mongo.upsert_repository(repo_doc.dict())

        # Persist file records (bulk)
        await self.mongo.bulk_upsert_files(enriched)

        state.files = enriched
        logger.info("[Step 1] Ingested %d files", len(enriched))
        return self._mark(state, PipelineStep.INGEST_REPO, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 2 — build_graph
    # ------------------------------------------------------------------

    async def _step_build_graph(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.BUILD_GRAPH, StepStatus.RUNNING)
        logger.info("[Step 2] Building dependency graph for %d files", len(state.files))

        nodes, edges = self.graph_builder.build(state.files)

        # Persist edges (dependency documents)
        dep_docs = [
            DependencyDocument(
                from_file_id = e["from_file_id"],
                to_file_id   = e["to_file_id"],
                type         = e["type"],
            ).dict()
            for e in edges
        ]
        await self.mongo.bulk_upsert_dependencies(dep_docs)

        state.graph_data = {"nodes": nodes, "edges": edges, "repo_id": state.repo_id}
        logger.info("[Step 2] Graph built: %d nodes, %d edges", len(nodes), len(edges))
        return self._mark(state, PipelineStep.BUILD_GRAPH, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 3 — analyze_bugs
    # ------------------------------------------------------------------

    async def _step_analyze_bugs(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.ANALYZE_BUGS, StepStatus.RUNNING)
        logger.info("[Step 3] Gemini scanning %d files for bugs", len(state.files))

        # Fan out Gemini calls with bounded concurrency (max 5 parallel)
        semaphore = asyncio.Semaphore(5)
        all_bugs: list[dict] = []

        async def _scan_one(file_dict: dict) -> list[dict]:
            async with semaphore:
                try:
                    bugs = await scan_file_for_bugs(
                        file_path=file_dict["path"],
                        file_content=file_dict["content"],
                        language=file_dict["language"],
                    )
                    for bug in bugs:
                        bug["bug_id"]  = str(uuid.uuid4())
                        bug["repo_id"] = state.repo_id
                        bug["file_id"] = file_dict["file_id"]
                        bug["status"]  = BugStatus.FOUND
                    return bugs
                except Exception as exc:
                    logger.warning("Bug scan failed for %s: %s", file_dict["path"], exc)
                    return []

        results = await asyncio.gather(*[_scan_one(f) for f in state.files])
        for bug_list in results:
            all_bugs.extend(bug_list)

        # Enrich each bug with affected_files from graph
        for bug in all_bugs:
            blast = self.graph_builder.blast_radius(
                file_id  = bug["file_id"],
                edges    = state.graph_data.get("edges", []),
            )
            bug["affected_files"] = blast

        # Persist all bugs
        await self.mongo.bulk_upsert_bugs(all_bugs)

        state.bugs = all_bugs
        logger.info("[Step 3] Found %d bugs across repo", len(all_bugs))
        return self._mark(state, PipelineStep.ANALYZE_BUGS, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 4 — rank_bugs
    # ------------------------------------------------------------------

    async def _step_rank_bugs(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.RANK_BUGS, StepStatus.RUNNING)

        SEVERITY_WEIGHT = {
            BugSeverity.CRITICAL : 100,
            BugSeverity.WARNING  : 50,
            BugSeverity.INFO     : 10,
        }

        def _rank_score(bug: dict) -> float:
            severity = SEVERITY_WEIGHT.get(bug.get("severity", BugSeverity.INFO), 10)
            blast    = len(bug.get("affected_files", []))
            return severity + (blast * 15)

        ranked = sorted(state.bugs, key=_rank_score, reverse=True)
        state.ranked_bugs = ranked

        logger.info("[Step 4] Bugs ranked. Top severity: %s",
                    ranked[0].get("type") if ranked else "none")
        return self._mark(state, PipelineStep.RANK_BUGS, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 5 — propose_fix
    # ------------------------------------------------------------------

    async def _step_propose_fix(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.PROPOSE_FIX, StepStatus.RUNNING)
        bug = state.current_bug
        logger.info("[Step 5] Proposing fix for bug: %s", bug.get("bug_id"))

        # Fetch full file content
        file_doc = await self.mongo.get_file(bug["file_id"])
        if not file_doc:
            raise ValueError(f"File {bug['file_id']} not found in MongoDB")

        # Fetch semantically similar code from other files (vector search)
        similar_snippets = await self.mongo.vector_search_similar_code(
            query=bug.get("plain_english_explanation", bug.get("type", "")),
            repo_id=state.repo_id,
            limit=3,
        )

        fix_result = await propose_minimal_fix(
            file_path      = file_doc["path"],
            file_content   = file_doc["content"],
            bug            = bug,
            similar_code   = similar_snippets,
            dependency_graph = state.graph_data,
        )

        state.fix = {
            "fix_id"        : str(uuid.uuid4()),
            "bug_id"        : bug["bug_id"],
            "original_code" : fix_result["original_snippet"],
            "fixed_code"    : fix_result["fixed_snippet"],
            "explanation"   : fix_result.get("explanation", ""),
            "test_generated": "",
            "test_passed"   : False,
            "committed_at"  : None,
            "commit_url"    : "",
        }

        logger.info("[Step 5] Fix proposed for bug %s", bug.get("bug_id"))
        return self._mark(state, PipelineStep.PROPOSE_FIX, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 6 — hallucination_check
    # ------------------------------------------------------------------

    async def _step_hallucination_check(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.HALLUCINATION_CHK, StepStatus.RUNNING)
        bug = state.current_bug
        fix = state.fix
        logger.info("[Step 6] Running hallucination guard for fix %s", fix["fix_id"])

        # Gemini second-pass self-check
        check_result = await hallucination_self_check(
            bug_description   = bug.get("plain_english_explanation", ""),
            original_code     = fix["original_code"],
            proposed_fix      = fix["fixed_code"],
            affected_files    = bug.get("affected_files", []),
        )

        # Confidence scorer combines Gemini verdict + static analysis + graph data
        confidence = self.confidence_scorer.score(
            gemini_confidence = check_result["confidence"],
            passes_static     = check_result.get("passes_static", True),
            blast_radius      = len(bug.get("affected_files", [])),
            similar_patterns  = check_result.get("similar_pattern_count", 0),
        )

        state.confidence             = confidence
        state.hallucination_passed   = check_result["is_root_cause_fix"]

        if not state.hallucination_passed:
            logger.warning(
                "[Step 6] Hallucination guard FLAGGED fix (confidence=%.1f). "
                "Outputting honest uncertainty instead of bad fix.",
                confidence,
            )
            # Update bug status to reflect uncertain fix
            await self.mongo.update_bug_status(
                bug_id = bug["bug_id"],
                status = BugStatus.FOUND,
                extra  = {
                    "confidence_score"          : confidence,
                    "hallucination_flag"        : True,
                    "hallucination_explanation" : check_result.get("reasoning", ""),
                },
            )

        state.fix["confidence_score"] = confidence
        return self._mark(state, PipelineStep.HALLUCINATION_CHK, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 7 — generate_test
    # ------------------------------------------------------------------

    async def _step_generate_test(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.GENERATE_TEST, StepStatus.RUNNING)

        if not state.hallucination_passed and state.confidence < 60:
            logger.warning("[Step 7] Skipping test gen — fix confidence too low (%.1f)", state.confidence)
            state.steps[PipelineStep.GENERATE_TEST.value] = StepStatus.SKIPPED
            state.steps[PipelineStep.RUN_TEST.value]      = StepStatus.SKIPPED
            return state

        bug = state.current_bug
        fix = state.fix

        test_code = await generate_unit_test(
            file_path    = bug.get("file_path", ""),
            original_code= fix["original_code"],
            fixed_code   = fix["fixed_code"],
            bug_type     = bug.get("type", ""),
            language     = bug.get("language", "python"),
        )

        state.test_code       = test_code
        state.fix["test_generated"] = test_code
        logger.info("[Step 7] Unit test generated (%d chars)", len(test_code))
        return self._mark(state, PipelineStep.GENERATE_TEST, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 8 — run_test
    # ------------------------------------------------------------------

    async def _step_run_test(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.RUN_TEST, StepStatus.RUNNING)

        if not state.test_code:
            logger.warning("[Step 8] No test to run — skipping")
            state.steps[PipelineStep.RUN_TEST.value] = StepStatus.SKIPPED
            return state

        bug = state.current_bug
        result = await self.sandbox.run_test(
            test_code   = state.test_code,
            source_code = state.fix["fixed_code"],
            language    = bug.get("language", "python"),
        )

        state.test_passed          = result["passed"]
        state.fix["test_passed"]   = result["passed"]

        if result["passed"]:
            logger.info("[Step 8] ✅ Test PASSED")
        else:
            logger.warning("[Step 8] ❌ Test FAILED: %s", result.get("error", ""))

        return self._mark(state, PipelineStep.RUN_TEST, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 9 — apply_fix
    # ------------------------------------------------------------------

    async def _step_apply_fix(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.APPLY_FIX, StepStatus.RUNNING)
        confidence = state.confidence
        bug = state.current_bug

        # Confidence gating logic from spec
        if confidence >= 85 and state.test_passed:
            # Auto-apply via GitLab MCP
            logger.info("[Step 9] Auto-applying fix (confidence=%.1f ≥ 85)", confidence)
            commit_result = await self.gitlab.commit_fix(
                repo_url     = state.repo_url,
                file_path    = bug.get("file_path", ""),
                original_code= state.fix["original_code"],
                fixed_code   = state.fix["fixed_code"],
                commit_message= (
                    f"fix({bug.get('type', 'bug')}): {bug.get('plain_english_explanation', '')[:60]} "
                    f"[ACRLO auto-fix confidence={confidence:.0f}]"
                ),
            )
            state.commit_url            = commit_result.get("commit_url", "")
            state.fix["committed_at"]   = datetime.now(timezone.utc).isoformat()
            state.fix["commit_url"]     = state.commit_url
            await self.mongo.update_bug_status(bug["bug_id"], BugStatus.COMMITTED)

        elif 60 <= confidence < 85:
            # Human approval required — surface fix but don't commit
            logger.info("[Step 9] Fix ready for human approval (confidence=%.1f)", confidence)
            await self.mongo.update_bug_status(bug["bug_id"], BugStatus.FIX_PROPOSED)

        else:
            # Analysis only — not safe to propose fix
            logger.warning(
                "[Step 9] Confidence too low (%.1f) — analysis only, no fix committed", confidence
            )
            await self.mongo.update_bug_status(bug["bug_id"], BugStatus.FOUND)

        return self._mark(state, PipelineStep.APPLY_FIX, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Step 10 — store_result
    # ------------------------------------------------------------------

    async def _step_store_result(self, state: PipelineState) -> PipelineState:
        state = self._mark(state, PipelineStep.STORE_RESULT, StepStatus.RUNNING)
        bug = state.current_bug
        fix = state.fix

        # Persist fix document
        fix_doc = FixDocument(
            fix_id        = fix["fix_id"],
            bug_id        = fix["bug_id"],
            original_code = fix["original_code"],
            fixed_code    = fix["fixed_code"],
            test_generated= fix.get("test_generated", ""),
            test_passed   = fix.get("test_passed", False),
            committed_at  = datetime.fromisoformat(fix["committed_at"]) if fix.get("committed_at") else None,
            commit_url    = fix.get("commit_url", ""),
        )
        await self.mongo.upsert_fix(fix_doc.dict())

        # Update pattern learning
        await self._update_pattern(
            repo_id  = state.repo_id,
            bug_type = bug.get("type", "unknown"),
        )

        # Recalculate and persist health score
        new_health = await self._calculate_health_score(state.repo_id)
        await self.mongo.update_health_score(state.repo_id, new_health)

        logger.info("[Step 10] Result stored. Health score → %d", new_health)
        return self._mark(state, PipelineStep.STORE_RESULT, StepStatus.DONE)

    # ------------------------------------------------------------------
    # Helper: update recurring pattern tracking
    # ------------------------------------------------------------------

    async def _update_pattern(self, repo_id: str, bug_type: str) -> None:
        existing = await self.mongo.get_pattern(repo_id=repo_id, bug_type=bug_type)
        now = datetime.now(timezone.utc)

        if existing:
            await self.mongo.update_pattern(
                pattern_id       = existing["pattern_id"],
                occurrence_count = existing["occurrence_count"] + 1,
                last_seen        = now,
            )
        else:
            pattern = PatternDocument(
                pattern_id       = str(uuid.uuid4()),
                repo_id          = repo_id,
                bug_type         = bug_type,
                occurrence_count = 1,
                first_seen       = now,
                last_seen        = now,
            )
            await self.mongo.upsert_pattern(pattern.dict())

    # ------------------------------------------------------------------
    # Helper: calculate repo health score 0-100
    # ------------------------------------------------------------------

    async def _calculate_health_score(self, repo_id: str) -> int:
        bugs = await self.mongo.get_bugs_for_repo(repo_id)
        if not bugs:
            return 100

        total    = len(bugs)
        critical = sum(1 for b in bugs if b.get("severity") == BugSeverity.CRITICAL)
        warnings = sum(1 for b in bugs if b.get("severity") == BugSeverity.WARNING)
        fixed    = sum(1 for b in bugs if b.get("status") == BugStatus.COMMITTED)

        # Penalise open bugs, reward fixes
        penalty = (critical * 10) + (warnings * 4)
        reward  = int((fixed / total) * 40) if total > 0 else 0
        score   = max(0, min(100, 100 - penalty + reward))
        return score

    # ------------------------------------------------------------------
    # Step status helper
    # ------------------------------------------------------------------

    @staticmethod
    def _mark(state: PipelineState, step: PipelineStep, status: StepStatus) -> PipelineState:
        state.steps[step.value] = status
        return state


# ---------------------------------------------------------------------------
# Utility helpers
# ---------------------------------------------------------------------------

_LANGUAGE_MAP: dict[str, str] = {
    ".py"   : "python",
    ".js"   : "javascript",
    ".ts"   : "typescript",
    ".jsx"  : "javascript",
    ".tsx"  : "typescript",
    ".go"   : "go",
    ".java" : "java",
    ".rb"   : "ruby",
    ".rs"   : "rust",
    ".cpp"  : "cpp",
    ".c"    : "c",
    ".cs"   : "csharp",
    ".php"  : "php",
    ".kt"   : "kotlin",
    ".swift": "swift",
}


def _detect_language(path: str) -> str:
    for ext, lang in _LANGUAGE_MAP.items():
        if path.endswith(ext):
            return lang
    return "unknown"


def _dominant_language(files: list[dict]) -> str:
    from collections import Counter
    counts = Counter(f.get("language", "unknown") for f in files)
    return counts.most_common(1)[0][0] if counts else "unknown"