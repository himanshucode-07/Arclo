export const MOCK_USER = {
  name:  'Himanshu',
  email: 'himanshu@arclo.dev',
}

// ─── RECENT SCANS ─────────────────────────────────────────────
export const MOCK_RECENT_SCANS = [
  {
    id:          'scan_001',
    repo_id:     'repo_001',
    repo_url:    'https://github.com/himanshu/ecommerce-api',
    repo_name:   'ecommerce-api',
    language:    'Python',
    status:      'complete',
    total_bugs:  14,
    critical:    2,
    high:        5,
    medium:      4,
    low:         3,
    health_score: 62,
    scanned_at:  '2024-01-15T10:30:00Z',
  },
  {
    id:          'scan_002',
    repo_id:     'repo_002',
    repo_url:    'https://github.com/himanshu/auth-service',
    repo_name:   'auth-service',
    language:    'TypeScript',
    status:      'complete',
    total_bugs:  7,
    critical:    0,
    high:        2,
    medium:      3,
    low:         2,
    health_score: 81,
    scanned_at:  '2024-01-14T08:15:00Z',
  },
  {
    id:          'scan_003',
    repo_id:     'repo_003',
    repo_url:    'https://github.com/himanshu/ml-pipeline',
    repo_name:   'ml-pipeline',
    language:    'Python',
    status:      'complete',
    total_bugs:  23,
    critical:    4,
    high:        8,
    medium:      7,
    low:         4,
    health_score: 44,
    scanned_at:  '2024-01-13T14:45:00Z',
  },
  {
    id:          'scan_004',
    repo_id:     'repo_004',
    repo_url:    'https://github.com/himanshu/portfolio-site',
    repo_name:   'portfolio-site',
    language:    'JavaScript',
    status:      'complete',
    total_bugs:  3,
    critical:    0,
    high:        0,
    medium:      1,
    low:         2,
    health_score: 94,
    scanned_at:  '2024-01-12T11:00:00Z',
  },
]

// ─── QUICK STATS ──────────────────────────────────────────────
export const MOCK_STATS = {
  total_scans:    24,
  bugs_found:     187,
  bugs_fixed:     143,
  avg_health:     72,
  critical_open:  6,
  fix_rate:       76,
}

// ─── BUGS (Review Page ke liye) ───────────────────────────────
export const MOCK_BUGS = [
  {
    bug_id:       'bug_001',
    severity:     'critical',
    category:     'security',
    title:        'SQL Injection vulnerability in user search',
    plain_english_explanation:
      'User input is directly concatenated into a SQL query without sanitization. An attacker can manipulate the query to access or delete any data in the database.',
    affected_files: ['src/routes/users.py', 'src/db/queries.py'],
    line_start:   47,
    line_end:     52,
    confidence_score: 96,
    status:       'auto_committed',
    original_code: `def search_users(query):
    sql = "SELECT * FROM users WHERE name = '" + query + "'"
    return db.execute(sql)`,
    fixed_code: `def search_users(query):
    sql = "SELECT * FROM users WHERE name = ?"
    return db.execute(sql, (query,))`,
    owasp_category: 'A03:2021 - Injection',
    fix_id:       'fix_001',
    commit_url:   'https://github.com/himanshu/ecommerce-api/commit/abc123',
  },
  {
    bug_id:       'bug_002',
    severity:     'high',
    category:     'security',
    title:        'Hardcoded JWT secret key in config',
    plain_english_explanation:
      'The JWT secret key is hardcoded directly in the source code. Anyone with repository access can forge authentication tokens and impersonate any user.',
    affected_files: ['src/config/auth.py'],
    line_start:   12,
    line_end:     12,
    confidence_score: 98,
    status:       'auto_committed',
    original_code: `JWT_SECRET = "mysecretkey123"`,
    fixed_code:   `JWT_SECRET = os.environ.get("JWT_SECRET")`,
    owasp_category: 'A02:2021 - Cryptographic Failures',
    fix_id:       'fix_002',
    commit_url:   'https://github.com/himanshu/ecommerce-api/commit/def456',
  },
  {
    bug_id:       'bug_003',
    severity:     'high',
    category:     'performance',
    title:        'N+1 query problem in order fetching',
    plain_english_explanation:
      'For every order in the list, a separate database query is fired to get user details. With 100 orders, this means 101 database queries instead of 2.',
    affected_files: ['src/routes/orders.py'],
    line_start:   89,
    line_end:     97,
    confidence_score: 88,
    status:       'pending_approval',
    original_code: `orders = Order.find_all()
for order in orders:
    order.user = User.find(order.user_id)`,
    fixed_code: `orders = Order.find_all()
user_ids = [o.user_id for o in orders]
users = User.find_many(user_ids)
user_map = {u.id: u for u in users}
for order in orders:
    order.user = user_map[order.user_id]`,
    fix_id:       'fix_003',
    commit_url:   null,
  },
  {
    bug_id:       'bug_004',
    severity:     'medium',
    category:     'logic',
    title:        'Off-by-one error in pagination',
    plain_english_explanation:
      'The pagination logic skips the last item on every page because the slice index is calculated incorrectly. Users browsing products will never see the last item on any page.',
    affected_files: ['src/utils/pagination.py'],
    line_start:   23,
    line_end:     25,
    confidence_score: 74,
    status:       'pending_approval',
    original_code: `end = page * limit
items = data[start:end]`,
    fixed_code: `end = page * limit
items = data[start:end + 1]`,
    fix_id:       'fix_004',
    commit_url:   null,
  },
  {
    bug_id:       'bug_005',
    severity:     'low',
    category:     'maintainability',
    title:        'Magic numbers without named constants',
    plain_english_explanation:
      'Numbers like 86400 and 3600 appear throughout the code with no explanation. Future developers will not know these represent seconds in a day and hour.',
    affected_files: ['src/utils/time_helpers.py'],
    line_start:   8,
    line_end:     15,
    confidence_score: 55,
    status:       'analysis_only',
    original_code: `if elapsed > 86400:
    expire_session()
if token_age > 3600:
    refresh_token()`,
    fixed_code: `SECONDS_PER_DAY  = 86400
SECONDS_PER_HOUR = 3600

if elapsed > SECONDS_PER_DAY:
    expire_session()
if token_age > SECONDS_PER_HOUR:
    refresh_token()`,
    fix_id:       'fix_005',
    commit_url:   null,
  },
]

// ─── GRAPH DATA (React Flow format) ───────────────────────────
export const MOCK_GRAPH = {
  nodes: [
    { id: 'main.py',          data: { label: 'main.py',          bugs: 0 }, position: { x: 300, y: 50  } },
    { id: 'routes/users.py',  data: { label: 'routes/users.py',  bugs: 2 }, position: { x: 100, y: 180 } },
    { id: 'routes/orders.py', data: { label: 'routes/orders.py', bugs: 1 }, position: { x: 500, y: 180 } },
    { id: 'db/queries.py',    data: { label: 'db/queries.py',    bugs: 1 }, position: { x: 100, y: 320 } },
    { id: 'config/auth.py',   data: { label: 'config/auth.py',   bugs: 1 }, position: { x: 300, y: 320 } },
    { id: 'utils/pagination.py',data:{label:'utils/pagination.py',bugs:1 }, position: { x: 500, y: 320 } },
  ],
  edges: [
    { id: 'e1', source: 'main.py',          target: 'routes/users.py',     type: 'import' },
    { id: 'e2', source: 'main.py',          target: 'routes/orders.py',    type: 'import' },
    { id: 'e3', source: 'routes/users.py',  target: 'db/queries.py',       type: 'calls'  },
    { id: 'e4', source: 'routes/users.py',  target: 'config/auth.py',      type: 'import' },
    { id: 'e5', source: 'routes/orders.py', target: 'utils/pagination.py', type: 'calls'  },
    { id: 'e6', source: 'routes/orders.py', target: 'db/queries.py',       type: 'calls'  },
  ],
}

// ─── HISTORY ──────────────────────────────────────────────────
export const MOCK_HISTORY = [
  {
    fix_id:       'fix_001',
    bug_title:    'SQL Injection in user search',
    severity:     'critical',
    category:     'security',
    status:       'committed',
    committed_at: '2024-01-15T11:00:00Z',
    commit_url:   'https://github.com/himanshu/ecommerce-api/commit/abc123',
    test_passed:  true,
    file_path:    'src/routes/users.py',
  },
  {
    fix_id:       'fix_002',
    bug_title:    'Hardcoded JWT secret',
    severity:     'high',
    category:     'security',
    status:       'committed',
    committed_at: '2024-01-15T11:05:00Z',
    commit_url:   'https://github.com/himanshu/ecommerce-api/commit/def456',
    test_passed:  true,
    file_path:    'src/config/auth.py',
  },
  {
    fix_id:       'fix_003',
    bug_title:    'N+1 query in order fetching',
    severity:     'high',
    category:     'performance',
    status:       'pending',
    committed_at: null,
    commit_url:   null,
    test_passed:  null,
    file_path:    'src/routes/orders.py',
  },
]