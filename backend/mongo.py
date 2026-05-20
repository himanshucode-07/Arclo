"""
mongo.py — MongoDB Atlas connection + all collection operations
ACRLO — Google Cloud Rapid Agent Hackathon

FastAPI integration:
  - Lifespan context manager (startup / shutdown)
  - get_db() as a FastAPI Depends() injectable
  - All async via motor (AsyncIOMotorClient)

Usage in main.py:
    from mongo import lifespan, get_db
    from fastapi import FastAPI, Depends
    from motor.motor_asyncio import AsyncIOMotorDatabase

    app = FastAPI(lifespan=lifespan)

    @app.get("/example")
    async def example(db: AsyncIOMotorDatabase = Depends(get_db)):
        ...
"""

import os
import logging
from contextlib import asynccontextmanager
from datetime import datetime
from typing import AsyncGenerator, Optional

from bson import ObjectId
from dotenv import load_dotenv
from fastapi import FastAPI
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo import ASCENDING, DESCENDING, UpdateOne
from pymongo.errors import PyMongoError

load_dotenv()

logger = logging.getLogger(__name__)

# Config

MONGODB_URI: str = os.getenv("MONGODB_URI", "")
MONGODB_DATABASE: str = os.getenv("MONGODB_DATABASE", "devmind")

if not MONGODB_URI:
    raise EnvironmentError(
        "MONGODB_URI is not set. Add your Atlas SRV string to .env"
    )

# Client singleton  (module-level, shared across requests)

_client: Optional[AsyncIOMotorClient] = None


def _get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(
            MONGODB_URI,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=10_000,
            socketTimeoutMS=30_000,
        )
        logger.info("MongoDB Atlas client initialised.")
    return _client


# FastAPI lifespan  (replaces on_event startup/shutdown)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Wire into FastAPI like this:
        app = FastAPI(lifespan=lifespan)
    On startup  → connect + create indexes
    On shutdown → close connection
    """
    # Startup 
    logger.info("Connecting to MongoDB Atlas…")
    client = _get_client()
    try:
        await client.admin.command("ping")
        logger.info("MongoDB Atlas ping OK.")
    except PyMongoError as exc:
        logger.error(f"MongoDB Atlas ping FAILED: {exc}")
        raise

    await _create_indexes()
    logger.info("ACRLO startup complete.")

    yield  #  app runs here

    # Shutdown
    global _client
    if _client:
        _client.close()
        _client = None
        logger.info("MongoDB connection closed.")


# FastAPI dependency  — use with Depends(get_db)

async def get_db() -> AsyncGenerator[AsyncIOMotorDatabase, None]:
    """
    FastAPI dependency.  Inject into routes:

        @router.get("/bugs/{repo_id}")
        async def get_bugs(repo_id: str, db = Depends(get_db)):
            return await fetch_bugs_for_repo(db, repo_id)
    """
    yield _get_client()[MONGODB_DATABASE]


# Indexes

async def _create_indexes() -> None:
    db = _get_client()[MONGODB_DATABASE]

    await db.repositories.create_index([("url", ASCENDING)], unique=True)
    await db.repositories.create_index([("health_score", DESCENDING)])

    await db.files.create_index([("repo_id", ASCENDING), ("path", ASCENDING)])
    await db.files.create_index([("repo_id", ASCENDING)])

    await db.dependencies.create_index([("from_file_id", ASCENDING)])
    await db.dependencies.create_index([("to_file_id", ASCENDING)])
    await db.dependencies.create_index(
        [("from_file_id", ASCENDING), ("to_file_id", ASCENDING)], unique=True
    )

    await db.bugs.create_index([("repo_id", ASCENDING), ("severity", ASCENDING)])
    await db.bugs.create_index([("file_id", ASCENDING)])
    await db.bugs.create_index([("status", ASCENDING)])

    await db.fixes.create_index([("bug_id", ASCENDING)])
    await db.fixes.create_index([("committed_at", DESCENDING)])

    await db.patterns.create_index(
        [("repo_id", ASCENDING), ("bug_type", ASCENDING)], unique=True
    )

    logger.info("MongoDB indexes ensured.")


# Helpers

def _s(doc: Optional[dict]) -> Optional[dict]:
    """Serialize ObjectId → str for JSON responses."""
    if doc is None:
        return None
    return {
        k: (str(v) if isinstance(v, ObjectId) else
            [str(i) if isinstance(i, ObjectId) else i for i in v] if isinstance(v, list)
            else v)
        for k, v in doc.items()
    }


# Health check

async def ping(db: AsyncIOMotorDatabase) -> bool:
    """Returns True if Atlas is reachable. Used by GET /api/health."""
    try:
        await db.command("ping")
        return True
    except PyMongoError as exc:
        logger.error(f"DB ping failed: {exc}")
        return False


# REPOSITORIES


async def upsert_repository(db: AsyncIOMotorDatabase, data: dict) -> dict:
    """
    Insert or update repo by URL.
    Required keys: url
    Optional keys: language, health_score
    """
    data.setdefault("health_score", 100)
    data.setdefault("language", "unknown")
    data["last_scanned"] = datetime.utcnow()

    doc = await db.repositories.find_one_and_update(
        {"url": data["url"]},
        {"$set": data},
        upsert=True,
        return_document=True,
    )
    return _s(doc)


async def get_repository(db: AsyncIOMotorDatabase, repo_id: str) -> Optional[dict]:
    doc = await db.repositories.find_one({"_id": ObjectId(repo_id)})
    return _s(doc)


async def get_repository_by_url(db: AsyncIOMotorDatabase, url: str) -> Optional[dict]:
    doc = await db.repositories.find_one({"url": url})
    return _s(doc)


async def list_repositories(db: AsyncIOMotorDatabase) -> list[dict]:
    cursor = db.repositories.find().sort("last_scanned", DESCENDING).limit(50)
    return [_s(doc) async for doc in cursor]


async def update_health_score(db: AsyncIOMotorDatabase, repo_id: str, score: float) -> None:
    await db.repositories.update_one(
        {"_id": ObjectId(repo_id)},
        {"$set": {"health_score": round(score, 2)}},
    )



# FILES


async def upsert_file(db: AsyncIOMotorDatabase, data: dict) -> dict:
    """
    Required keys: repo_id, path, content, embedding (list[float])
    """
    data["last_modified"] = datetime.utcnow()
    doc = await db.files.find_one_and_update(
        {"repo_id": data["repo_id"], "path": data["path"]},
        {"$set": data},
        upsert=True,
        return_document=True,
    )
    return _s(doc)


async def get_file(db: AsyncIOMotorDatabase, file_id: str) -> Optional[dict]:
    doc = await db.files.find_one({"_id": ObjectId(file_id)})
    return _s(doc)


async def get_file_by_path(db: AsyncIOMotorDatabase, repo_id: str, path: str) -> Optional[dict]:
    doc = await db.files.find_one({"repo_id": repo_id, "path": path})
    return _s(doc)


async def get_files_for_repo(db: AsyncIOMotorDatabase, repo_id: str) -> list[dict]:
    """Returns all files for a repo — embeddings excluded (large field)."""
    cursor = db.files.find({"repo_id": repo_id}, {"embedding": 0})
    return [_s(doc) async for doc in cursor]



# VECTOR SEARCH  (Atlas $vectorSearch)


async def vector_search_files(
    db: AsyncIOMotorDatabase,
    query_embedding: list[float],
    repo_id: str,
    top_k: int = 5,
) -> list[dict]:
    """
    Semantic similarity search across files in a repo.

    Atlas vector index required (create in Atlas UI → Search Indexes):
    ──────────────────────────────────────────────────────────
    Index name : file_embedding_index
    Collection : files
    JSON definition:
    {
      "mappings": {
        "dynamic": true,
        "fields": {
          "embedding": {
            "dimensions": 768,
            "similarity": "cosine",
            "type": "knnVector"
          }
        }
      }
    }
    ──────────────────────────────────────────────────────────
    Adjust dimensions to match your embedding model:
      text-embedding-004 (Google) → 768
      text-embedding-3-small (OpenAI) → 1536
    """
    pipeline = [
        {
            "$vectorSearch": {
                "index": "file_embedding_index",
                "path": "embedding",
                "queryVector": query_embedding,
                "numCandidates": top_k * 10,
                "limit": top_k,
                "filter": {"repo_id": repo_id},
            }
        },
        {
            "$project": {
                "embedding": 0,
                "score": {"$meta": "vectorSearchScore"},
            }
        },
    ]
    try:
        cursor = db.files.aggregate(pipeline)
        return [_s(doc) async for doc in cursor]
    except PyMongoError as exc:
        logger.warning(f"Vector search failed (Atlas index configured?): {exc}")
        return []



# DEPENDENCIES


async def upsert_dependency(
    db: AsyncIOMotorDatabase,
    from_file_id: str,
    to_file_id: str,
    dep_type: str = "import",
) -> None:
    """dep_type: 'import' | 'calls' | 'extends'"""
    await db.dependencies.update_one(
        {"from_file_id": from_file_id, "to_file_id": to_file_id},
        {"$set": {"type": dep_type}},
        upsert=True,
    )


async def bulk_upsert_dependencies(db: AsyncIOMotorDatabase, edges: list[dict]) -> None:
    """
    edges: [{"from_file_id": str, "to_file_id": str, "type": str}, ...]
    Efficient batch insert for large repos.
    """
    if not edges:
        return
    ops = [
        UpdateOne(
            {"from_file_id": e["from_file_id"], "to_file_id": e["to_file_id"]},
            {"$set": {"type": e.get("type", "import")}},
            upsert=True,
        )
        for e in edges
    ]
    await db.dependencies.bulk_write(ops, ordered=False)


async def get_dependencies_for_repo(db: AsyncIOMotorDatabase, repo_id: str) -> list[dict]:
    """All dependency edges for a repo (resolved from file_ids)."""
    file_ids = [
        str(doc["_id"])
        async for doc in db.files.find({"repo_id": repo_id}, {"_id": 1})
    ]
    cursor = db.dependencies.find({"from_file_id": {"$in": file_ids}})
    return [_s(doc) async for doc in cursor]


async def get_affected_files(
    db: AsyncIOMotorDatabase,
    file_id: str,
    depth: int = 3,
) -> list[str]:
    """
    BFS: finds all files that DEPEND ON the given file (blast radius).
    These are the files that could break if file_id changes.
    depth controls hop count (default 3 = reasonable for most repos).
    Returns list of file_id strings (excludes the source file).
    """
    visited: set[str] = set()
    frontier: set[str] = {file_id}

    for _ in range(depth):
        if not frontier:
            break
        cursor = db.dependencies.find(
            {"to_file_id": {"$in": list(frontier)}},
            {"from_file_id": 1},
        )
        next_frontier: set[str] = set()
        async for doc in cursor:
            fid = doc["from_file_id"]
            if fid not in visited:
                next_frontier.add(fid)
        visited.update(frontier)
        frontier = next_frontier - visited

    visited.discard(file_id)
    return list(visited)



# BUGS


async def insert_bug(db: AsyncIOMotorDatabase, data: dict) -> dict:
    """
    Required keys: repo_id, file_id, line_number, type, severity,
                   plain_english_explanation, affected_files, confidence_score
    severity values: 'critical' | 'warning' | 'info'
    status default : 'found'
    """
    data.setdefault("status", "found")
    data.setdefault("affected_files", [])
    data.setdefault("confidence_score", 0)
    data["created_at"] = datetime.utcnow()

    result = await db.bugs.insert_one(data)
    data["_id"] = str(result.inserted_id)
    return _s(data)


async def get_bug(db: AsyncIOMotorDatabase, bug_id: str) -> Optional[dict]:
    doc = await db.bugs.find_one({"_id": ObjectId(bug_id)})
    return _s(doc)


async def get_bugs_for_repo(db: AsyncIOMotorDatabase, repo_id: str) -> list[dict]:
    """Returns bugs sorted: critical → warning → info."""
    _order = {"critical": 0, "warning": 1, "info": 2}
    cursor = db.bugs.find({"repo_id": repo_id})
    bugs = [_s(doc) async for doc in cursor]
    bugs.sort(key=lambda b: _order.get(b.get("severity", "info"), 3))
    return bugs


async def update_bug_status(db: AsyncIOMotorDatabase, bug_id: str, status: str) -> None:
    """status: 'found' | 'fix_proposed' | 'test_passed' | 'committed'"""
    await db.bugs.update_one(
        {"_id": ObjectId(bug_id)},
        {"$set": {"status": status, "updated_at": datetime.utcnow()}},
    )


async def update_bug_confidence(
    db: AsyncIOMotorDatabase, bug_id: str, score: float
) -> None:
    await db.bugs.update_one(
        {"_id": ObjectId(bug_id)},
        {"$set": {"confidence_score": round(score, 2)}},
    )


async def delete_bugs_for_repo(db: AsyncIOMotorDatabase, repo_id: str) -> int:
    """Wipes stale bugs before a fresh scan."""
    result = await db.bugs.delete_many({"repo_id": repo_id})
    return result.deleted_count



# FIXES


async def insert_fix(db: AsyncIOMotorDatabase, data: dict) -> dict:
    """
    Required keys: bug_id, original_code, fixed_code, test_generated
    Optional keys: test_passed, committed_at, commit_url
    """
    data.setdefault("test_passed", False)
    data.setdefault("committed_at", None)
    data.setdefault("commit_url", None)
    data["created_at"] = datetime.utcnow()

    result = await db.fixes.insert_one(data)
    data["_id"] = str(result.inserted_id)
    return _s(data)


async def get_fix(db: AsyncIOMotorDatabase, fix_id: str) -> Optional[dict]:
    doc = await db.fixes.find_one({"_id": ObjectId(fix_id)})
    return _s(doc)


async def get_fix_by_bug(db: AsyncIOMotorDatabase, bug_id: str) -> Optional[dict]:
    """Latest fix for a given bug."""
    doc = await db.fixes.find_one(
        {"bug_id": bug_id}, sort=[("created_at", DESCENDING)]
    )
    return _s(doc)


async def update_fix_test_result(
    db: AsyncIOMotorDatabase, fix_id: str, passed: bool
) -> None:
    await db.fixes.update_one(
        {"_id": ObjectId(fix_id)},
        {"$set": {"test_passed": passed, "updated_at": datetime.utcnow()}},
    )


async def update_fix_commit(
    db: AsyncIOMotorDatabase, fix_id: str, commit_url: str
) -> None:
    await db.fixes.update_one(
        {"_id": ObjectId(fix_id)},
        {"$set": {"committed_at": datetime.utcnow(), "commit_url": commit_url}},
    )


async def get_fix_history(
    db: AsyncIOMotorDatabase, repo_id: str, limit: int = 50
) -> list[dict]:
    """Recent fixes for a repo (joins via bug_ids)."""
    bug_ids = [
        str(doc["_id"])
        async for doc in db.bugs.find({"repo_id": repo_id}, {"_id": 1})
    ]
    cursor = (
        db.fixes.find({"bug_id": {"$in": bug_ids}})
        .sort("created_at", DESCENDING)
        .limit(limit)
    )
    return [_s(doc) async for doc in cursor]



# PATTERNS


async def upsert_pattern(
    db: AsyncIOMotorDatabase, repo_id: str, bug_type: str
) -> dict:
    """
    Increments occurrence_count each time a bug_type is seen.
    Sets first_seen on creation, updates last_seen every call.
    """
    now = datetime.utcnow()
    doc = await db.patterns.find_one_and_update(
        {"repo_id": repo_id, "bug_type": bug_type},
        {
            "$inc": {"occurrence_count": 1},
            "$set": {"last_seen": now},
            "$setOnInsert": {"first_seen": now},
        },
        upsert=True,
        return_document=True,
    )
    return _s(doc)


async def get_patterns_for_repo(db: AsyncIOMotorDatabase, repo_id: str) -> list[dict]:
    cursor = db.patterns.find({"repo_id": repo_id}).sort("occurrence_count", DESCENDING)
    return [_s(doc) async for doc in cursor]


async def get_recurring_patterns(
    db: AsyncIOMotorDatabase, repo_id: str, min_occurrences: int = 3
) -> list[dict]:
    """Systemic issues — same bug type appearing ≥ min_occurrences times."""
    cursor = db.patterns.find(
        {"repo_id": repo_id, "occurrence_count": {"$gte": min_occurrences}}
    ).sort("occurrence_count", DESCENDING)
    return [_s(doc) async for doc in cursor]



# HEALTH SCORE  (computed from open bugs)


async def compute_and_store_health_score(
    db: AsyncIOMotorDatabase, repo_id: str
) -> float:
    """
    Scoring:
      Start  : 100
      critical open bug : -15
      warning  open bug :  -5
      info     open bug :  -1
      Floor  : 0

    Persists result to repositories collection.
    Returns the computed score.
    """
    pipeline = [
        {"$match": {"repo_id": repo_id, "status": {"$in": ["found", "fix_proposed"]}}},
        {"$group": {"_id": "$severity", "count": {"$sum": 1}}},
    ]
    deductions = 0.0
    async for doc in db.bugs.aggregate(pipeline):
        sev, count = doc["_id"], doc["count"]
        if sev == "critical":
            deductions += count * 15
        elif sev == "warning":
            deductions += count * 5
        else:
            deductions += count * 1

    score = max(0.0, 100.0 - deductions)
    await update_health_score(db, repo_id, score)
    return score



# GRAPH DATA  (React Flow format)


async def get_graph_data(db: AsyncIOMotorDatabase, repo_id: str) -> dict:
    """
    Returns nodes + edges in React Flow shape.

    nodes: [{ id, label, path, has_bugs }]
    edges: [{ id, source, target, type   }]

    has_bugs flag → frontend highlights bug-containing nodes in red.
    """
    files = await get_files_for_repo(db, repo_id)

    # Collect file_ids that have at least one open bug
    bug_file_ids: set[str] = set()
    async for doc in db.bugs.find({"repo_id": repo_id}, {"file_id": 1}):
        bug_file_ids.add(doc["file_id"])

    nodes = [
        {
            "id": f["_id"],
            "label": f["path"].split("/")[-1],
            "path": f["path"],
            "has_bugs": f["_id"] in bug_file_ids,
        }
        for f in files
    ]

    edges_raw = await get_dependencies_for_repo(db, repo_id)
    edges = [
        {
            "id": e["_id"],
            "source": e["from_file_id"],
            "target": e["to_file_id"],
            "type": e.get("type", "import"),
        }
        for e in edges_raw
    ]

    return {"nodes": nodes, "edges": edges}