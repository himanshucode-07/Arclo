"""
models.py — ACRLO Pydantic Data Models
All data shapes for 6 MongoDB collections + API request/response schemas.
Google Cloud Rapid Agent Hackathon — Apache 2.0
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from uuid import uuid4

from pydantic import BaseModel, Field, HttpUrl, validator


# Enums

class SeverityLevel(str, Enum):
    CRITICAL = "critical"
    WARNING  = "warning"
    INFO     = "info"


class BugStatus(str, Enum):
    FOUND          = "found"
    FIX_PROPOSED   = "fix_proposed"
    TEST_PASSED    = "test_passed"
    COMMITTED      = "committed"
    FLAGGED        = "flagged"          # hallucination guard triggered


class DependencyType(str, Enum):
    IMPORT  = "import"
    CALLS   = "calls"
    EXTENDS = "extends"


class ConfidenceAction(str, Enum):
    AUTO_APPLY      = "auto_apply"      # score >= 85
    HUMAN_APPROVAL  = "human_approval"  # 60–84
    ANALYSIS_ONLY   = "analysis_only"   # < 60


class AgentStep(str, Enum):
    INGEST_REPO        = "ingest_repo"
    BUILD_GRAPH        = "build_graph"
    ANALYZE_BUGS       = "analyze_bugs"
    RANK_BUGS          = "rank_bugs"
    PROPOSE_FIX        = "propose_fix"
    HALLUCINATION_CHECK = "hallucination_check"
    GENERATE_TEST      = "generate_test"
    RUN_TEST           = "run_test"
    APPLY_FIX          = "apply_fix"
    STORE_RESULT       = "store_result"


class AgentStepStatus(str, Enum):
    PENDING   = "pending"
    RUNNING   = "running"
    DONE      = "done"
    FAILED    = "failed"
    SKIPPED   = "skipped"


# Helper: default UUID factory

def _uuid() -> str:
    return str(uuid4())


# MongoDB Collection Models

class Repository(BaseModel):
    """
    Collection: repositories
    One document per scanned repository.
    """
    repo_id:      str      = Field(default_factory=_uuid, alias="_id")
    url:          str      = Field(..., description="GitLab or GitHub repo URL")
    language:     Optional[str]  = Field(None, description="Primary language detected")
    last_scanned: Optional[datetime] = None
    health_score: float    = Field(default=0.0, ge=0.0, le=100.0,
                                   description="Overall codebase health 0–100")
    file_count:   int      = Field(default=0)
    bug_count:    int      = Field(default=0)
    scan_status:  str      = Field(default="pending",
                                   description="pending | scanning | complete | failed")
    created_at:   datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id":          "repo-abc123",
                "url":          "https://gitlab.com/team/myproject",
                "language":     "Python",
                "last_scanned": "2024-01-15T10:30:00Z",
                "health_score": 72.5,
                "file_count":   48,
                "bug_count":    3,
                "scan_status":  "complete",
            }
        }


class File(BaseModel):
    """
    Collection: files
    One document per source file inside a repository.
    embedding is a 768-dim vector stored for MongoDB Atlas Vector Search.
    """
    file_id:       str      = Field(default_factory=_uuid, alias="_id")
    repo_id:       str      = Field(..., description="Parent repository ID")
    path:          str      = Field(..., description="Relative file path within repo")
    content:       str      = Field(..., description="Raw source code content")
    embedding:     Optional[List[float]] = Field(
                       None,
                       description="Vector embedding (768-dim) for semantic search"
                   )
    language:      Optional[str]  = None
    line_count:    int            = Field(default=0)
    function_names: List[str]     = Field(default_factory=list)
    class_names:    List[str]     = Field(default_factory=list)
    import_names:   List[str]     = Field(default_factory=list)
    last_modified:  Optional[datetime] = None
    indexed_at:     datetime      = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True


class Dependency(BaseModel):
    """
    Collection: dependencies
    Directed edge in the dependency graph.
    from_file_id → to_file_id
    """
    dep_id:       str            = Field(default_factory=_uuid, alias="_id")
    repo_id:      str            = Field(..., description="Repository this edge belongs to")
    from_file_id: str            = Field(..., description="Source file node")
    to_file_id:   str            = Field(..., description="Target file node")
    type:         DependencyType = Field(..., description="import | calls | extends")
    symbol:       Optional[str]  = Field(None, description="Specific function/class name imported")
    created_at:   datetime       = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True


class Bug(BaseModel):
    """
    Collection: bugs
    One document per detected bug.
    affected_files holds all file IDs with cascading impact (blast radius).
    """
    bug_id:                  str           = Field(default_factory=_uuid, alias="_id")
    repo_id:                 str           = Field(...)
    file_id:                 str           = Field(...)
    file_path:               str           = Field(..., description="Human-readable file path")
    line_number:             Optional[int] = None
    type:                    str           = Field(..., description="null_pointer | sql_injection | broken_import | etc.")
    severity:                SeverityLevel = Field(...)
    plain_english_explanation: str         = Field(..., description="One-sentence plain English description")
    why_it_matters:          str           = Field(..., description="User impact in plain English")
    affected_files:          List[str]     = Field(
                                 default_factory=list,
                                 description="File IDs with cascading impact (blast radius)"
                             )
    blast_radius:            int           = Field(default=0, description="Count of affected files")
    confidence_score:        float         = Field(default=0.0, ge=0.0, le=100.0)
    confidence_action:       ConfidenceAction = Field(default=ConfidenceAction.ANALYSIS_ONLY)
    status:                  BugStatus     = Field(default=BugStatus.FOUND)
    hallucination_flagged:   bool          = Field(
                                 default=False,
                                 description="True when hallucination guard fired"
                             )
    detected_at:             datetime      = Field(default_factory=datetime.utcnow)

    @validator("blast_radius", always=True, pre=False)
    def set_blast_radius(cls, v, values):
        affected = values.get("affected_files", [])
        return len(affected) if affected else v

    @validator("confidence_action", always=True, pre=False)
    def set_confidence_action(cls, v, values):
        score = values.get("confidence_score", 0.0)
        if score >= 85:
            return ConfidenceAction.AUTO_APPLY
        elif score >= 60:
            return ConfidenceAction.HUMAN_APPROVAL
        return ConfidenceAction.ANALYSIS_ONLY

    class Config:
        populate_by_name = True


class Fix(BaseModel):
    """
    Collection: fixes
    One document per fix attempt for a bug.
    """
    fix_id:         str            = Field(default_factory=_uuid, alias="_id")
    bug_id:         str            = Field(...)
    repo_id:        str            = Field(...)
    original_code:  str            = Field(..., description="Code snippet before fix")
    fixed_code:     str            = Field(..., description="Code snippet after fix")
    diff:           Optional[str]  = Field(None, description="Unified diff string")
    test_generated: Optional[str]  = Field(None, description="Gemini-generated unit test code")
    test_passed:    Optional[bool] = None
    test_output:    Optional[str]  = Field(None, description="stdout/stderr from sandbox")
    committed_at:   Optional[datetime] = None
    commit_url:     Optional[str]  = None
    approved_by:    Optional[str]  = Field(None, description="User ID if human-approved")
    created_at:     datetime       = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True


class Pattern(BaseModel):
    """
    Collection: patterns
    Tracks recurring bug types per repository for codebase health insights.
    """
    pattern_id:       str      = Field(default_factory=_uuid, alias="_id")
    repo_id:          str      = Field(...)
    bug_type:         str      = Field(..., description="Recurring bug type identifier")
    occurrence_count: int      = Field(default=1, ge=1)
    first_seen:       datetime = Field(default_factory=datetime.utcnow)
    last_seen:        datetime = Field(default_factory=datetime.utcnow)
    affected_files:   List[str] = Field(
                          default_factory=list,
                          description="All file paths where this pattern appeared"
                      )
    insight:          Optional[str] = Field(
                          None,
                          description="Gemini-generated systemic insight about this pattern"
                      )

    class Config:
        populate_by_name = True


# Agent Pipeline State

class AgentStepState(BaseModel):
    step:       AgentStep       = Field(...)
    status:     AgentStepStatus = Field(default=AgentStepStatus.PENDING)
    started_at: Optional[datetime] = None
    ended_at:   Optional[datetime] = None
    message:    Optional[str]   = None
    error:      Optional[str]   = None


class PipelineState(BaseModel):
    """Tracks the 10-step agent pipeline for a single fix run."""
    pipeline_id: str            = Field(default_factory=_uuid)
    repo_id:     str            = Field(...)
    bug_id:      Optional[str]  = None
    fix_id:      Optional[str]  = None
    steps:       List[AgentStepState] = Field(
                     default_factory=lambda: [
                         AgentStepState(step=s) for s in AgentStep
                     ]
                 )
    started_at:  datetime       = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None


# API Request / Response Schemas

class ScanRequest(BaseModel):
    """POST /api/scan"""
    repo_url: str = Field(..., description="Full GitLab or GitHub repository URL")
    branch:   str = Field(default="main", description="Branch to scan")

    class Config:
        json_schema_extra = {
            "example": {
                "repo_url": "https://gitlab.com/team/myproject",
                "branch":   "main",
            }
        }


class ScanResponse(BaseModel):
    repo_id:     str
    scan_status: str
    message:     str
    pipeline_id: str


class BugCardResponse(BaseModel):
    """
    Single bug card as rendered in the frontend BugCard component.
    All fields use plain English — no raw code jargon in user-facing fields.
    """
    bug_id:                    str
    file_path:                 str
    line_number:               Optional[int]
    type:                      str
    severity:                  SeverityLevel
    plain_english_explanation: str
    why_it_matters:            str
    affected_files:            List[str]
    blast_radius:              int
    confidence_score:          float
    confidence_action:         ConfidenceAction
    status:                    BugStatus
    hallucination_flagged:     bool
    fix_id:                    Optional[str] = None


class BugsListResponse(BaseModel):
    """GET /api/bugs/{repo_id}"""
    repo_id:  str
    total:    int
    critical: int
    warning:  int
    info:     int
    bugs:     List[BugCardResponse]


class GraphNode(BaseModel):
    id:       str
    label:    str        = Field(..., description="Short filename")
    path:     str        = Field(..., description="Full relative path")
    language: Optional[str] = None
    bug_count: int       = Field(default=0)


class GraphEdge(BaseModel):
    source: str
    target: str
    type:   DependencyType


class GraphResponse(BaseModel):
    """GET /api/graph/{repo_id}"""
    repo_id: str
    nodes:   List[GraphNode]
    edges:   List[GraphEdge]


class FixRequest(BaseModel):
    """POST /api/fix/{bug_id}"""
    approved_by: Optional[str] = Field(None, description="User ID for human-approval flow")


class FixStatusResponse(BaseModel):
    """GET /api/fix/{fix_id}/status"""
    fix_id:       str
    bug_id:       str
    test_passed:  Optional[bool]
    committed_at: Optional[datetime]
    commit_url:   Optional[str]
    pipeline:     Optional[PipelineState]
    diff:         Optional[str]
    test_output:  Optional[str]


class HistoryEntry(BaseModel):
    fix_id:      str
    bug_type:    str
    file_path:   str
    severity:    SeverityLevel
    test_passed: Optional[bool]
    committed_at: Optional[datetime]
    commit_url:  Optional[str]


class PatternInsight(BaseModel):
    bug_type:         str
    occurrence_count: int
    first_seen:       datetime
    last_seen:        datetime
    insight:          Optional[str]
    affected_files:   List[str]


class HistoryResponse(BaseModel):
    """GET /api/history/{repo_id}"""
    repo_id:      str
    health_score: float
    total_fixes:  int
    fixes:        List[HistoryEntry]
    patterns:     List[PatternInsight]


class HealthCheckResponse(BaseModel):
    """GET /api/health"""
    status:    str = "ok"
    version:   str = "1.0.0"
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Hallucination Guard Schema

class HallucinationCheckResult(BaseModel):
    """
    Result of Gemini's second reasoning pass (Feature 4 — Hallucination Guard).
    If confident is False, fix is NOT committed regardless of score.
    """
    confident:        bool
    confidence_score: float = Field(..., ge=0.0, le=100.0)
    reasoning:        str   = Field(..., description="Gemini's self-check reasoning")
    root_cause_solved: bool  = Field(..., description="Does fix address root cause?")
    pattern_matched_only: bool = Field(
                              ...,
                              description="True = superficial pattern match, not root fix"
                          )
    human_review_note: Optional[str] = Field(
                            None,
                            description="Shown to user when confident=False"
                        )


# Vector Search Schema

class VectorSearchResult(BaseModel):
    file_id:    str
    path:       str
    score:      float = Field(..., description="Cosine similarity score")
    snippet:    str   = Field(..., description="Relevant content excerpt")
    repo_id:    str