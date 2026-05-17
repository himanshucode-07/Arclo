# ACRLO — AI Codebase Review & Learning Oracle

> **Hackathon submission for [Rapid Agent Hackathon](https://rapid-agent.devpost.com)**

ACRLO is an AI-powered codebase intelligence agent that reviews entire repositories, finds bugs, understands how code is connected, fixes issues without breaking other parts, and explains everything in plain English.

> **Repo note:** This repository snapshot contains the hackathon write-up/design only (no runnable `frontend/` or `backend/` source code yet).

---

## Repository Contents (This Repo)

- `README.md` — hackathon write-up/design
- `LICENSE` — Apache 2.0

---

## The Problem

Every existing code review tool has at least one of these fatal flaws:

| Tool Type | Failure Mode |
|-----------|--------------|
| Static analyzers | No AI reasoning — miss semantic bugs |
| LLM-based reviewers | Hallucinate fixes that break other files |
| File-by-file scanners | No cross-file context — blind to ripple effects |
| AI assistants | Give jargon-heavy output junior devs can't act on |

**ACRLO addresses all four simultaneously.**

---

## How It Works

ACRLO is a 10-step autonomous agent pipeline:

```
ingest_repo → build_graph → analyze_bugs → rank_bugs → propose_fix
     → hallucination_check → generate_test → run_test → apply_fix → store_result
```

1. **Ingests** your entire repository — every file, function, import, and class
2. **Builds** a live dependency graph in MongoDB Atlas showing which files depend on which
3. **Analyzes** bugs with Gemini 1.5 Pro — syntax errors, security issues, logic flaws
4. **Ranks** bugs by severity and blast radius (how many files a fix could break)
5. **Proposes** the smallest possible fix that solves the root cause
6. **Self-checks** via a second Gemini reasoning pass (hallucination guard)
7. **Generates** a unit test for every proposed fix
8. **Runs** that test in an isolated Docker sandbox
9. **Commits** only if the test passes — via GitLab MCP
10. **Stores** the fix, pattern, and result for codebase health tracking

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS + React Flow |
| Backend | FastAPI (Python) on Google Cloud Run |
| AI Engine | Gemini 1.5 Pro via Google Cloud Vertex AI |
| Agent Framework | Google Cloud Agent Builder |
| Database | MongoDB Atlas (with vector search + MCP) |
| Repo Actions | GitLab MCP |
| Test Sandbox | Docker on Cloud Run |
| Auth | JWT |
| CI/CD | Google Cloud Build |

---

## Core Features

### 🔍 Repository Ingestion
Paste any GitLab or GitHub repo URL. ACRLO clones it, reads every file, extracts function names, class names, import statements, and file relationships — then builds a full dependency graph stored in MongoDB Atlas with vector embeddings for semantic search.

### 🕸️ Codebase Graph Memory
MongoDB stores the dependency graph as nodes (files/functions) and edges (calls/imports/extends). Before any fix is applied, the agent queries this graph to identify every file a change could affect. This is the **"won't break other code" guarantee**.

### 🐛 Multi-Step Bug Analysis
- **Step 1** — Scan each file for syntax errors, common bug patterns, security issues
- **Step 2** — Cross-reference with dependency graph to find cascading impact
- **Step 3** — Rank bugs by severity and blast radius
- **Step 4** — Generate plain English explanation (no jargon)
- **Step 5** — Propose the minimal fix — smallest code change that actually works

### 🛡️ Hallucination Guard
After generating a fix, Gemini runs a second reasoning pass asking itself: *"Does this fix actually solve the root cause, or am I pattern-matching superficially?"*

If confidence drops below threshold, ACRLO outputs:
> *"I am not certain — here is what I know and what needs human review"*

**Honest uncertainty beats confident hallucination.**

### 📊 Fix Confidence Score
Every fix is scored 0–100 based on four signals:

| Signal | Weight |
|--------|--------|
| Similar patterns in training data | Baseline |
| Fix passes static analysis | +modifier |
| Dependency graph shows no ripple effects | +modifier |
| Generated unit test passes in sandbox | Final gate |

- **Score > 85** → Auto-apply via GitLab MCP
- **Score 60–85** → Show fix, request human approval
- **Score < 60** → Show analysis only, flag for manual review

### 🧪 Test Before Commit
For every proposed fix, Gemini generates a unit test. The Docker sandbox runs it. Only if the test passes does the agent commit via GitLab MCP. Fix is validated before it ever touches your real repo.

### 📋 Plain English Impact Report
Output is a card per bug containing:
- **What is broken** — one sentence, no jargon
- **Why it matters** — user impact description
- **Which other files are affected** — explicit list
- **Confidence score** — visual gauge (0–100)
- **The fix** — diff view
- **Test result** — passed / failed / pending

### 📈 Fix History & Pattern Learning
Every fix stored in MongoDB with timestamp, file, bug type, fix applied, and test result. Over time, ACRLO detects recurring patterns:

> *"This repo has had 4 null pointer bugs in the same module, suggesting a systemic issue in how data is validated."*

This drives a **Codebase Health Score** shown on the dashboard.

---

## Proposed Project Structure

> This is the **proposed** repository layout for the full implementation; it is not included in this repo snapshot.

```
acrlo/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── RepoInput.jsx
│   │   │   ├── BugCard.jsx
│   │   │   ├── DependencyGraph.jsx
│   │   │   ├── DiffViewer.jsx
│   │   │   ├── ConfidenceGauge.jsx
│   │   │   └── FixStatusTracker.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── RepoView.jsx
│   │   │   └── FixHistory.jsx
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── main.py            # FastAPI app
│   ├── agent.py           # Google Cloud Agent Builder logic
│   ├── gemini.py          # Vertex AI Gemini calls
│   ├── graph.py           # Dependency graph builder
│   ├── sandbox.py         # Docker test runner
│   ├── mongo.py           # MongoDB Atlas connection + MCP
│   ├── gitlab_mcp.py      # GitLab MCP integration
│   ├── hallucination.py   # Confidence scoring + self-check
│   └── models.py          # Pydantic data models
│
├── docker/
│   └── sandbox.Dockerfile # Isolated test environment
│
├── docs/
│   ├── README.md
│   ├── ARCHITECTURE.md
│   └── API.md
│
├── .env.example
├── .gitignore
└── cloudbuild.yaml        # Google Cloud Build CI/CD
```

---

## Planned API Endpoints

> Planned API surface for the full implementation.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/scan` | Trigger full repository scan |
| `GET` | `/api/bugs/{repo_id}` | Get all bugs found |
| `GET` | `/api/graph/{repo_id}` | Get dependency graph data |
| `POST` | `/api/fix/{bug_id}` | Trigger fix for a specific bug |
| `GET` | `/api/fix/{fix_id}/status` | Check fix + test status |
| `GET` | `/api/history/{repo_id}` | Fix history and patterns |
| `GET` | `/api/health` | Health check |

---

## Planned MongoDB Collections

> Planned MongoDB schema for the full implementation.

| Collection | Key Fields |
|------------|-----------|
| `repositories` | repo_id, url, language, last_scanned, health_score |
| `files` | file_id, repo_id, path, content, embedding (vector), last_modified |
| `dependencies` | from_file_id, to_file_id, type (import/calls/extends) |
| `bugs` | bug_id, severity, plain_english_explanation, affected_files, confidence_score, status |
| `fixes` | fix_id, original_code, fixed_code, test_generated, test_passed, committed_at, commit_url |
| `patterns` | pattern_id, bug_type, occurrence_count, first_seen, last_seen |

---

## Getting Started (Planned)

> This section describes how you would run ACRLO **once the full source code is published**. In this repo snapshot, there is nothing to build/run yet.

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker
- Google Cloud account with Vertex AI enabled
- MongoDB Atlas cluster
- GitLab account with API token

### 1. Clone the repo
```bash
git clone https://github.com/your-org/acrlo.git
cd acrlo
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in your values (see Environment Variables below)
```

### 3. Start the backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

### 5. Build the Docker sandbox
```bash
docker build -f docker/sandbox.Dockerfile -t acrlo-sandbox .
```
---

## How ACRLO Delivers
| Criteria | Details |
|----------|---------|
| **Potential Impact** | Fixes bugs without breaking code — saves hours of developer debugging time daily |
| **Technological Implementation** | Dependency graph + hallucination guard + test-before-commit = non-trivial 10-step agent pipeline |
| **Quality of the Idea** | No existing free tool does full codebase context-aware safe fixing |
| **Presentation Quality** | Dependency graph UI + fix cards + diff viewer + live commit = visually compelling |

## Architecture

Architecture docs are not included in this repo snapshot yet.

---

## License

Apache 2.0 — open source as required for hackathon submission.

---

## Built For

[Rapid Agent Hackathon](https://rapid-agent.devpost.com) — an autonomous multi-step agent that solves a real developer problem end to end.
