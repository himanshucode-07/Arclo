"""
models.py — ACRLO Pydantic v2 Models
FastAPI-native data shapes for all 6 MongoDB collections + API schemas.
Google Cloud Rapid Agent Hackathon — Apache 2.0
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Annotated, Any, List, Optional
from uuid import uuid4

from bson import ObjectId
from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator


# MongoDB ObjectId compatibility for FastAPI
# FastAPI serialises responses to JSON — ObjectId is not JSON serialisable
# by default. PyObjectId converts it to a plain string automatically.

def _validate_object_id(v: Any) -> str:
    if isinstance(v, ObjectId):
        return str(v)
    if isinstance(v, str) and ObjectId.is_valid(v):
        return v
    raise ValueError(f"Invalid ObjectId: {v}")

PyObjectId = Annotated[str, BeforeValidator(_validate_object_id)]


def _uuid() -> str:
    return str(uuid4())


# Enums

class SeverityLevel(str, Enum):
    CRITICAL = "critical"
    WARNING  = "warning"
    INFO     = "info"


class BugStatus(str, Enum):
    FOUND         = "found"
    FIX_PROPOSED  = "fix_proposed"
    TEST_PASSED   = "test_passed"
    COMMITTED     = "committed"
    FLAGGED       = "flagged"       # hallucination guard fired


class DependencyType(str, Enum):
    IMPORT  = "import"
    CALLS   = "calls"
    EXTENDS = "extends"


class ConfidenceAction(str, Enum):
    AUTO_APPLY     = "auto_apply"      # score >= 85
    HUMAN_APPROVAL = "human_approval"  # 60-84
    ANALYSIS_ONLY  = "analysis_only"   # < 60


class AgentStep(str, Enum):
    INGEST_REPO         = "ingest_repo"
    BUILD_GRAPH         = "build_graph"
    ANALYZE_BUGS        = "analyze_bugs"
    RANK_BUGS           = "rank_bugs"
    PROPOSE_FIX         = "propose_fix"
    HALLUCINATION_CHECK = "hallucination_check"
    GENERATE_TEST       = "generate_test"
    RUN_TEST            = "run_test"
    APPLY_FIX           = "apply_fix"
    STORE_RESULT        = "store_result"


class AgentStepStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    DONE    = "done"
    FAILED  = "failed"
    SKIPPED = "skipped"


# Base model — shared FastAPI config for all models

class ACRLOBase(BaseModel):
    model_config = ConfigDict(
        populate_by_name        = True,
        arbitrary_types_allowed = True,
        json_encoders           = {ObjectId: str, datetime: lambda v: v.isoformat()},
    )


# MongoDB Collection Models

class Repository(ACRLOBase):
    """Collection: repositories"""
    id:           str      = Field(default_factory=_uuid, alias="_id")
    url:          str      = Field(..., description="GitLab or GitHub repo URL")
    language:     Optional[str]      = None
    last_scanned: Optional[datetime] = None
    health_score: float   = Field(default=0.0, ge=0.0, le=100.0)
    file_count:   int     = Field(default=0)
    bug_count:    int     = Field(default=0)
    scan_status:  str     = Field(default="pending")
    created_at:   datetime = Field(default_factory=datetime.utcnow)


class File(ACRLOBase):
    """Collection: files — embedding is 768-dim for Atlas Vector Search"""
    id:             str              = Field(default_factory=_uuid, alias="_id")
    repo_id:        str              = Field(...)
    path:           str              = Field(...)
    content:        str              = Field(...)
    embedding:      Optional[List[float]] = None
    language:       Optional[str]    = None
    line_count:     int              = Field(default=0)
    function_names: List[str]        = Field(default_factory=list)
    class_names:    List[str]        = Field(default_factory=list)
    import_names:   List[str]        = Field(default_factory=list)
    last_modified:  Optional[datetime] = None
    indexed_at:     datetime         = Field(default_factory=datetime.utcnow)


class Dependency(ACRLOBase):
    """Collection: dependencies — directed edge from_file_id -> to_file_id"""
    id:           str            = Field(default_factory=_uuid, alias="_id")
    repo_id:      str            = Field(...)
    from_file_id: str            = Field(...)
    to_file_id:   str            = Field(...)
    type:         DependencyType = Field(...)
    symbol:       Optional[str]  = None
    created_at:   datetime       = Field(default_factory=datetime.utcnow)


class Bug(ACRLOBase):
    """Collection: bugs — blast_radius and confidence_action are auto-derived"""
    id:                        str           = Field(default_factory=_uuid, alias="_id")
    repo_id:                   str           = Field(...)
    file_id:                   str           = Field(...)
    file_path:                 str           = Field(...)
    line_number:               Optional[int] = None
    type:                      str           = Field(...)
    severity:                  SeverityLevel = Field(...)
    plain_english_explanation: str           = Field(...)
    why_it_matters:            str           = Field(...)
    affected_files:            List[str]     = Field(default_factory=list)
    blast_radius:              int           = Field(default=0)
    confidence_score:          float         = Field(default=0.0, ge=0.0, le=100.0)
    confidence_action:         ConfidenceAction = Field(default=ConfidenceAction.ANALYSIS_ONLY)
    status:                    BugStatus     = Field(default=BugStatus.FOUND)
    hallucination_flagged:     bool          = Field(default=False)
    detected_at:               datetime      = Field(default_factory=datetime.utcnow)

    @field_validator("blast_radius", mode="before")
    @classmethod
    def compute_blast_radius(cls, v: int, info: Any) -> int:
        affected = (info.data or {}).get("affected_files", [])
        return len(affected) if affected else v

    @field_validator("confidence_action", mode="before")
    @classmethod
    def compute_confidence_action(cls, v: Any, info: Any) -> ConfidenceAction:
        score = (info.data or {}).get("confidence_score", 0.0)
        if score >= 85:
            return ConfidenceAction.AUTO_APPLY
        elif score >= 60:
            return ConfidenceAction.HUMAN_APPROVAL
        return ConfidenceAction.ANALYSIS_ONLY


class Fix(ACRLOBase):
    """Collection: fixes"""
    id:             str            = Field(default_factory=_uuid, alias="_id")
    bug_id:         str            = Field(...)
    repo_id:        str            = Field(...)
    original_code:  str            = Field(...)
    fixed_code:     str            = Field(...)
    diff:           Optional[str]  = None
    test_generated: Optional[str]  = None
    test_passed:    Optional[bool] = None
    test_output:    Optional[str]  = None
    committed_at:   Optional[datetime] = None
    commit_url:     Optional[str]  = None
    approved_by:    Optional[str]  = None
    created_at:     datetime       = Field(default_factory=datetime.utcnow)


class Pattern(ACRLOBase):
    """Collection: patterns — feeds codebase health score"""
    id:               str       = Field(default_factory=_uuid, alias="_id")
    repo_id:          str       = Field(...)
    bug_type:         str       = Field(...)
    occurrence_count: int       = Field(default=1, ge=1)
    first_seen:       datetime  = Field(default_factory=datetime.utcnow)
    last_seen:        datetime  = Field(default_factory=datetime.utcnow)
    affected_files:   List[str] = Field(default_factory=list)
    insight:          Optional[str] = None


# Agent Pipeline State

class AgentStepState(ACRLOBase):
    step:       AgentStep       = Field(...)
    status:     AgentStepStatus = Field(default=AgentStepStatus.PENDING)
    started_at: Optional[datetime] = None
    ended_at:   Optional[datetime] = None
    message:    Optional[str]   = None
    error:      Optional[str]   = None


class PipelineState(ACRLOBase):
    """Full 10-step agent pipeline tracker — feeds frontend FixStatusTracker.jsx"""
    pipeline_id:  str                  = Field(default_factory=_uuid)
    repo_id:      str                  = Field(...)
    bug_id:       Optional[str]        = None
    fix_id:       Optional[str]        = None
    steps:        List[AgentStepState] = Field(
                      default_factory=lambda: [AgentStepState(step=s) for s in AgentStep]
                  )
    started_at:   datetime             = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime]   = None


# API Request Schemas

class ScanRequest(ACRLOBase):
    """POST /api/scan"""
    repo_url: str = Field(..., description="Full GitLab or GitHub URL")
    branch:   str = Field(default="main")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "repo_url": "https://gitlab.com/team/myproject",
                "branch":   "main",
            }
        }
    )


class FixRequest(ACRLOBase):
    """POST /api/fix/{bug_id}"""
    approved_by: Optional[str] = Field(None, description="Required for human_approval flow")


# API Response Schemas  (used as response_model= in FastAPI route decorators)

class ScanResponse(ACRLOBase):
    repo_id:     str
    scan_status: str
    message:     str
    pipeline_id: str


class BugCardResponse(ACRLOBase):
    """Maps 1:1 to frontend BugCard.jsx"""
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


class BugsListResponse(ACRLOBase):
    """GET /api/bugs/{repo_id}"""
    repo_id:  str
    total:    int
    critical: int
    warning:  int
    info:     int
    bugs:     List[BugCardResponse]


class GraphNode(ACRLOBase):
    """Maps to a React Flow node in DependencyGraph.jsx"""
    id:        str
    label:     str
    path:      str
    language:  Optional[str] = None
    bug_count: int           = Field(default=0)


class GraphEdge(ACRLOBase):
    """Maps to a React Flow edge in DependencyGraph.jsx"""
    source: str
    target: str
    type:   DependencyType


class GraphResponse(ACRLOBase):
    """GET /api/graph/{repo_id}"""
    repo_id: str
    nodes:   List[GraphNode]
    edges:   List[GraphEdge]


class FixStatusResponse(ACRLOBase):
    """GET /api/fix/{fix_id}/status"""
    fix_id:       str
    bug_id:       str
    test_passed:  Optional[bool]
    committed_at: Optional[datetime]
    commit_url:   Optional[str]
    pipeline:     Optional[PipelineState]
    diff:         Optional[str]
    test_output:  Optional[str]


class HistoryEntry(ACRLOBase):
    fix_id:       str
    bug_type:     str
    file_path:    str
    severity:     SeverityLevel
    test_passed:  Optional[bool]
    committed_at: Optional[datetime]
    commit_url:   Optional[str]


class PatternInsight(ACRLOBase):
    bug_type:         str
    occurrence_count: int
    first_seen:       datetime
    last_seen:        datetime
    insight:          Optional[str]
    affected_files:   List[str]


class HistoryResponse(ACRLOBase):
    """GET /api/history/{repo_id}"""
    repo_id:      str
    health_score: float
    total_fixes:  int
    fixes:        List[HistoryEntry]
    patterns:     List[PatternInsight]


class HealthCheckResponse(ACRLOBase):
    """GET /api/health"""
    status:    str      = "ok"
    version:   str      = "1.0.0"
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Hallucination Guard Schema

class HallucinationCheckResult(ACRLOBase):
    """
    Gemini second reasoning pass result.
    confident=False means fix is never committed — user sees honest uncertainty.
    """
    confident:            bool
    confidence_score:     float = Field(..., ge=0.0, le=100.0)
    reasoning:            str
    root_cause_solved:    bool
    pattern_matched_only: bool
    human_review_note:    Optional[str] = None



# Vector Search Result

class VectorSearchResult(ACRLOBase):
    """Returned by MongoDB Atlas Vector Search on files.embedding"""
    file_id: str
    path:    str
    score:   float = Field(..., description="Cosine similarity 0.0-1.0")
    snippet: str
    repo_id: str