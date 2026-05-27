"""
gemini.py — DevMind AI Engine
Handles all Gemini 1.5 Pro calls via Google Cloud Vertex AI.
Functions:
  - analyze_bugs()        → scan file for bugs
  - propose_fix()         → generate minimal fix
  - hallucination_check() → self-verify the fix
  - generate_test()       → write unit test for fix
"""

import os
import json
import logging
from typing import Optional
import vertexai
from vertexai.generative_models import GenerativeModel, GenerationConfig
from dotenv import load_dotenv

# ── Load environment variables ──────────────────────────────────────────────
load_dotenv()

GOOGLE_CLOUD_PROJECT = os.getenv("GOOGLE_CLOUD_PROJECT")
GOOGLE_CLOUD_REGION  = os.getenv("GOOGLE_CLOUD_REGION", "us-central1")
GEMINI_MODEL         = "gemini-1.5-pro"

# ── Logging setup ────────────────────────────────────────────────────────────
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO").upper())
logger = logging.getLogger(__name__)

# ── Initialize Vertex AI once at module load ─────────────────────────────────
try:
    vertexai.init(project=GOOGLE_CLOUD_PROJECT, location=GOOGLE_CLOUD_REGION)
    model = GenerativeModel(GEMINI_MODEL)
    logger.info(f"Vertex AI initialized — project={GOOGLE_CLOUD_PROJECT}, model={GEMINI_MODEL}")
except Exception as e:
    logger.error(f"Failed to initialize Vertex AI: {e}")
    raise


# ── Shared generation config ─────────────────────────────────────────────────
def _get_generation_config(temperature: float = 0.2) -> GenerationConfig:
    """
    Low temperature = more deterministic, less hallucination.
    Use 0.2 for analysis/fixing, 0.4 for test generation.
    """
    return GenerationConfig(
        temperature=temperature,
        max_output_tokens=4096,
        top_p=0.95,
    )


# ── Helper: call Gemini and return raw text ──────────────────────────────────
def _call_gemini(prompt: str, temperature: float = 0.2) -> str:
    """
    Internal helper — sends prompt to Gemini, returns response text.
    Raises RuntimeError if the call fails.
    """
    try:
        response = model.generate_content(
            prompt,
            generation_config=_get_generation_config(temperature),
        )
        return response.text.strip()
    except Exception as e:
        logger.error(f"Gemini API call failed: {e}")
        raise RuntimeError(f"Gemini call failed: {e}")


# ── Helper: safely parse JSON from Gemini response ───────────────────────────
def _parse_json(raw: str, context: str = "") -> dict | list:
    """
    Gemini sometimes wraps JSON in markdown code fences.
    This strips fences and parses cleanly.
    """
    # Remove markdown code fences if present
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        # Remove first line (```json or ```) and last line (```)
        cleaned = "\n".join(lines[1:-1]).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error in {context}: {e}\nRaw response:\n{raw}")
        raise ValueError(f"Gemini returned invalid JSON in {context}: {e}")


# ════════════════════════════════════════════════════════════════════════════
# FUNCTION 1 — analyze_bugs
# ════════════════════════════════════════════════════════════════════════════

def analyze_bugs(file_content: str, file_path: str) -> list[dict]:
    """
    Scans a single file for bugs using Gemini 1.5 Pro.

    Args:
        file_content : full source code of the file as a string
        file_path    : relative path of the file in the repo (e.g. "src/auth.py")

    Returns:
        List of bug dicts, each containing:
        {
            "line_number"          : int,
            "type"                 : str,   # e.g. "null_pointer", "sql_injection"
            "severity"             : str,   # "critical" | "warning" | "info"
            "plain_english"        : str,   # one sentence, no jargon
            "technical_detail"     : str,   # for developers who want depth
            "affected_code_snippet": str,   # the problematic lines
        }
    """
    logger.info(f"analyze_bugs → {file_path}")

    prompt = f"""
You are an expert code security and quality reviewer.
Analyze the following source code file for bugs, security vulnerabilities,
and code quality issues.

FILE PATH: {file_path}

SOURCE CODE:
```
{file_content}
```

Return ONLY a valid JSON array. No explanation, no markdown outside the JSON.
Each element must follow this exact schema:
{{
  "line_number": <integer, best estimate of where the bug starts>,
  "type": <string, one of: "null_pointer" | "sql_injection" | "broken_import" |
           "unhandled_exception" | "hardcoded_secret" | "race_condition" |
           "memory_leak" | "logic_error" | "security_vulnerability" | "other">,
  "severity": <string, one of: "critical" | "warning" | "info">,
  "plain_english": <string, one sentence explaining the bug to a non-technical person, no jargon>,
  "technical_detail": <string, technical explanation for developers>,
  "affected_code_snippet": <string, the exact lines of problematic code>
}}

Rules:
- If there are no bugs, return an empty array: []
- Only report real bugs, not style preferences
- plain_english must be understandable by a junior developer or product manager
- Be precise about line numbers
- Order bugs by severity: critical first, then warning, then info
"""

    raw = _call_gemini(prompt, temperature=0.2)
    bugs = _parse_json(raw, context=f"analyze_bugs({file_path})")

    if not isinstance(bugs, list):
        raise ValueError(f"analyze_bugs expected a list, got {type(bugs)}")

    logger.info(f"analyze_bugs → {file_path} → {len(bugs)} bugs found")
    return bugs


# ════════════════════════════════════════════════════════════════════════════
# FUNCTION 2 — propose_fix
# ════════════════════════════════════════════════════════════════════════════

def propose_fix(bug: dict, file_content: str) -> dict:
    """
    Generates the minimal possible fix for a given bug.

    Args:
        bug          : a bug dict returned by analyze_bugs()
        file_content : full source code of the file containing the bug

    Returns:
        {
            "original_code" : str,   # the broken code snippet
            "fixed_code"    : str,   # the corrected replacement
            "explanation"   : str,   # plain English: what changed and why
            "fix_summary"   : str,   # one-line summary for the diff viewer header
            "lines_changed" : int,   # how many lines were modified
        }
    """
    logger.info(f"propose_fix → bug type={bug.get('type')} line={bug.get('line_number')}")

    prompt = f"""
You are an expert software engineer specializing in minimal, safe code fixes.
Your goal is to fix exactly ONE bug with the smallest possible code change.
Do NOT refactor, do NOT improve unrelated code, do NOT change style.

BUG DETAILS:
- Type        : {bug.get('type')}
- Severity    : {bug.get('severity')}
- Line Number : {bug.get('line_number')}
- Description : {bug.get('technical_detail')}
- Broken Code : {bug.get('affected_code_snippet')}

FULL FILE CONTENT:
```
{file_content}
```

Return ONLY a valid JSON object. No explanation outside the JSON.
Schema:
{{
  "original_code": <string, the exact broken code that must be replaced>,
  "fixed_code"   : <string, the corrected replacement code>,
  "explanation"  : <string, plain English explanation of what you changed and why,
                   understandable by a junior developer>,
  "fix_summary"  : <string, one short sentence for the diff viewer header>,
  "lines_changed": <integer, number of lines modified>
}}

Rules:
- original_code must be a verbatim substring of the full file content
- fixed_code must be a drop-in replacement — same indentation, same context
- Minimal change only — fix the bug, nothing else
- explanation must be jargon-free and actionable
"""

    raw = _call_gemini(prompt, temperature=0.2)
    fix = _parse_json(raw, context=f"propose_fix(line={bug.get('line_number')})")

    if not isinstance(fix, dict):
        raise ValueError(f"propose_fix expected a dict, got {type(fix)}")

    required_keys = {"original_code", "fixed_code", "explanation", "fix_summary", "lines_changed"}
    missing = required_keys - fix.keys()
    if missing:
        raise ValueError(f"propose_fix response missing keys: {missing}")

    logger.info(f"propose_fix → success, {fix.get('lines_changed')} lines changed")
    return fix


# ════════════════════════════════════════════════════════════════════════════
# FUNCTION 3 — hallucination_check
# ════════════════════════════════════════════════════════════════════════════

def hallucination_check(
    original_code: str,
    fixed_code: str,
    bug: dict,
    file_content: Optional[str] = None,
) -> dict:
    """
    Gemini reads its own proposed fix and critically evaluates it.
    This is the second reasoning pass — the "hallucination guard".

    Args:
        original_code : the broken code snippet
        fixed_code    : the proposed replacement
        bug           : the bug dict (for context)
        file_content  : optional full file for deeper analysis

    Returns:
        {
            "confidence_score"     : int,    # 0–100
            "addresses_root_cause" : bool,   # does fix solve the real problem?
            "potential_side_effects": list,  # list of strings
            "reasoning"            : str,    # Gemini's self-evaluation
            "recommendation"       : str,    # "auto_apply" | "human_review" | "analysis_only"
            "uncertain"            : bool,   # True if Gemini is not confident
        }

    Confidence thresholds (from brief):
        >= 85  → auto_apply    (commit automatically via GitLab MCP)
        60–84  → human_review  (show fix, ask human to approve)
        < 60   → analysis_only (flag for manual review)
    """
    logger.info(f"hallucination_check → bug type={bug.get('type')}")

    file_context_section = ""
    if file_content:
        file_context_section = f"""
FULL FILE CONTEXT (for deeper analysis):
```
{file_content}
```
"""

    prompt = f"""
You are a senior code reviewer performing a critical evaluation of an AI-generated fix.
Your job is to be SKEPTICAL. Do NOT assume the fix is correct.
Ask yourself: does this fix actually solve the root cause, or is it just pattern-matching?

BUG BEING FIXED:
- Type        : {bug.get('type')}
- Severity    : {bug.get('severity')}
- Line Number : {bug.get('line_number')}
- Description : {bug.get('technical_detail')}

ORIGINAL (BROKEN) CODE:
```
{original_code}
```

PROPOSED FIX:
```
{fixed_code}
```
{file_context_section}

Critically evaluate this fix and return ONLY a valid JSON object. No text outside JSON.
Schema:
{{
  "confidence_score"      : <integer 0–100, your confidence the fix is correct and safe>,
  "addresses_root_cause"  : <boolean, true if fix solves root cause not just symptoms>,
  "potential_side_effects": <array of strings, list any risks or side effects of this fix>,
  "reasoning"             : <string, your detailed evaluation — be honest about uncertainty>,
  "recommendation"        : <string, exactly one of: "auto_apply" | "human_review" | "analysis_only">,
  "uncertain"             : <boolean, true if you are not confident in this fix>
}}

Scoring guide:
- 85–100 → you are very confident, fix is correct, minimal side effects → "auto_apply"
- 60–84  → fix looks reasonable but has some uncertainty → "human_review"
- 0–59   → fix may be wrong, incomplete, or risky → "analysis_only"

Be honest. If you are unsure, say so. Honest uncertainty beats confident hallucination.
"""

    raw = _call_gemini(prompt, temperature=0.1)  # Very low temp for self-evaluation
    result = _parse_json(raw, context="hallucination_check")

    if not isinstance(result, dict):
        raise ValueError(f"hallucination_check expected a dict, got {type(result)}")

    # Enforce recommendation based on confidence score (safety override)
    score = int(result.get("confidence_score", 0))
    if score >= 85:
        result["recommendation"] = "auto_apply"
    elif score >= 60:
        result["recommendation"] = "human_review"
    else:
        result["recommendation"] = "analysis_only"
        result["uncertain"] = True

    logger.info(
        f"hallucination_check → score={score}, "
        f"recommendation={result['recommendation']}, "
        f"uncertain={result.get('uncertain', False)}"
    )
    return result


# ════════════════════════════════════════════════════════════════════════════
# FUNCTION 4 — generate_test
# ════════════════════════════════════════════════════════════════════════════

def generate_test(bug: dict, fixed_code: str, language: str = "python") -> dict:
    """
    Generates a unit test that validates the proposed fix works correctly.

    Args:
        bug        : the bug dict (for context about what was broken)
        fixed_code : the corrected code that needs to be tested
        language   : programming language of the file (default: "python")

    Returns:
        {
            "test_code"     : str,   # complete runnable unit test
            "test_filename" : str,   # suggested filename (e.g. "test_fix_line_42.py")
            "test_framework": str,   # e.g. "pytest", "unittest", "jest"
            "description"   : str,   # what the test checks in plain English
        }
    """
    logger.info(f"generate_test → language={language}, bug type={bug.get('type')}")

    # Map language to test framework
    framework_map = {
        "python"     : "pytest",
        "javascript" : "jest",
        "typescript" : "jest",
        "java"       : "junit",
        "go"         : "go test",
        "ruby"       : "rspec",
        "php"        : "phpunit",
    }
    framework = framework_map.get(language.lower(), "pytest")

    prompt = f"""
You are an expert software engineer writing a unit test to validate a bug fix.
Write a test that PROVES the fix works and the original bug no longer exists.

LANGUAGE  : {language}
FRAMEWORK : {framework}

BUG THAT WAS FIXED:
- Type        : {bug.get('type')}
- Line Number : {bug.get('line_number')}
- Description : {bug.get('technical_detail')}
- Plain English: {bug.get('plain_english')}

FIXED CODE:
```
{fixed_code}
```

Return ONLY a valid JSON object. No text outside JSON.
Schema:
{{
  "test_code"     : <string, complete runnable unit test code>,
  "test_filename" : <string, suggested filename e.g. "test_fix_line_42.py">,
  "test_framework": <string, the test framework used>,
  "description"   : <string, one sentence explaining what the test verifies in plain English>
}}

Rules:
- test_code must be complete and immediately runnable — no placeholders, no TODO comments
- Include both a test for the FIXED behavior (should pass) and optionally a test
  for the BROKEN behavior (should fail without fix) if feasible
- Use descriptive test function names like test_null_check_prevents_crash()
- Add brief inline comments explaining what each assertion checks
- test_filename must follow the convention: test_fix_line_{{line_number}}.{{ext}}
"""

    raw = _call_gemini(prompt, temperature=0.4)  # Slightly higher for creative test writing
    result = _parse_json(raw, context=f"generate_test(line={bug.get('line_number')})")

    if not isinstance(result, dict):
        raise ValueError(f"generate_test expected a dict, got {type(result)}")

    required_keys = {"test_code", "test_filename", "test_framework", "description"}
    missing = required_keys - result.keys()
    if missing:
        raise ValueError(f"generate_test response missing keys: {missing}")

    logger.info(f"generate_test → framework={result.get('test_framework')}, "
                f"file={result.get('test_filename')}")
    return result


# ════════════════════════════════════════════════════════════════════════════
# BONUS — explain_impact  (used for plain English Bug Cards in the UI)
# ════════════════════════════════════════════════════════════════════════════

def explain_impact(bug: dict, affected_files: list[str]) -> dict:
    """
    Generates the plain English impact report shown on each Bug Card in the UI.

    Args:
        bug            : bug dict from analyze_bugs()
        affected_files : list of file paths that this bug impacts

    Returns:
        {
            "what_is_broken" : str,   # one sentence, zero jargon
            "why_it_matters" : str,   # user impact explanation
            "blast_radius"   : str,   # plain English summary of affected files
        }
    """
    logger.info(f"explain_impact → bug type={bug.get('type')}, "
                f"affected_files={len(affected_files)}")

    affected_str = "\n".join(f"  - {f}" for f in affected_files) if affected_files else "  - None"

    prompt = f"""
You are a technical writer explaining a software bug to a mixed audience
(developers, product managers, and stakeholders).

BUG:
- Type     : {bug.get('type')}
- Severity : {bug.get('severity')}
- Detail   : {bug.get('technical_detail')}

FILES AFFECTED BY THIS BUG:
{affected_str}

Return ONLY a valid JSON object. No text outside JSON.
Schema:
{{
  "what_is_broken" : <string, ONE sentence explaining the bug — no technical jargon,
                     readable by a non-developer>,
  "why_it_matters" : <string, 1–2 sentences on real user or business impact
                     e.g. "Users may see an error when logging in" or
                     "Attackers could access private data">,
  "blast_radius"   : <string, plain English summary of how many files are affected
                     and what that means practically>
}}
"""

    raw = _call_gemini(prompt, temperature=0.3)
    result = _parse_json(raw, context="explain_impact")

    if not isinstance(result, dict):
        raise ValueError(f"explain_impact expected a dict, got {type(result)}")

    logger.info("explain_impact → success")
    return result