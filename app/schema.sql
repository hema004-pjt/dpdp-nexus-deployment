PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS requirements (
  id TEXT PRIMARY KEY,
  framework_id TEXT NOT NULL,
  reference TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL,
  source_type TEXT NOT NULL,
  source_ref TEXT NOT NULL,
  effective_status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rules (
  id TEXT PRIMARY KEY,
  requirement_id TEXT NOT NULL REFERENCES requirements(id),
  title TEXT NOT NULL,
  rationale TEXT NOT NULL,
  methods_json TEXT NOT NULL,
  seed_result TEXT NOT NULL,
  seed_confidence REAL NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  evaluated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidence (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  assessment_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  finding_ids_json TEXT NOT NULL,
  confidence REAL NOT NULL,
  hash TEXT NOT NULL,
  excerpt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assessment_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id TEXT UNIQUE NOT NULL,
  organisation_id TEXT DEFAULT 'org_anvaya',
  target_url TEXT,
  score INTEGER DEFAULT 0,
  band TEXT DEFAULT 'critical',
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organisations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  legal_name TEXT NOT NULL,
  sector TEXT NOT NULL,
  size TEXT NOT NULL,
  primary_domain TEXT NOT NULL,
  headquarters TEXT NOT NULL,
  data_protection_contact TEXT NOT NULL,
  grievance_contact TEXT NOT NULL,
  posture_score INTEGER NOT NULL,
  posture_band TEXT NOT NULL,
  posture_confidence REAL NOT NULL,
  last_assessment_at TEXT NOT NULL,
  monitored_domains_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  organisation_id TEXT NOT NULL REFERENCES organisations(id),
  avatar_initials TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS findings (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  organisation_id TEXT DEFAULT 'org_anvaya',
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  confidence REAL NOT NULL,
  requires_human_review INTEGER NOT NULL DEFAULT 1,
  what_was_found TEXT NOT NULL,
  where_found_json TEXT NOT NULL,
  why_it_matters TEXT NOT NULL,
  related_requirement_ids_json TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  suggested_remediation TEXT NOT NULL,
  detected_at TEXT NOT NULL,
  owner TEXT
);

CREATE TABLE IF NOT EXISTS remediation_tasks (
  id TEXT PRIMARY KEY,
  finding_id TEXT NOT NULL,
  organisation_id TEXT DEFAULT 'org_anvaya',
  issue TEXT NOT NULL,
  severity TEXT NOT NULL,
  stage TEXT NOT NULL,
  owner TEXT NOT NULL,
  department TEXT NOT NULL,
  due_date TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  suggested_action TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS data_fields (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  label TEXT NOT NULL,
  discovered_on TEXT NOT NULL,
  selector TEXT NOT NULL,
  declared_purpose TEXT,
  observed_context TEXT NOT NULL,
  consent_evidence TEXT,
  third_party_relationship TEXT,
  severity TEXT NOT NULL,
  confidence REAL NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  region_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  organisation_id TEXT DEFAULT 'org_anvaya',
  title TEXT NOT NULL,
  detected_at TEXT NOT NULL,
  systems_json TEXT NOT NULL,
  data_categories_json TEXT NOT NULL,
  potentially_affected INTEGER NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL,
  actions_json TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  notifications_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rights_requests (
  id TEXT PRIMARY KEY,
  organisation_id TEXT DEFAULT 'org_anvaya',
  kind TEXT NOT NULL,
  principal_reference TEXT NOT NULL,
  received_at TEXT NOT NULL,
  due_at TEXT NOT NULL,
  stage TEXT NOT NULL,
  owner TEXT NOT NULL,
  note TEXT NOT NULL,
  history_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  organisation_id TEXT DEFAULT 'org_anvaya',
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT NOT NULL,
  at TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0,
  href TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS complaints_regulatory (
  id TEXT PRIMARY KEY,
  reference_number TEXT UNIQUE NOT NULL,
  organisation_id TEXT NOT NULL,
  complainant_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL,
  priority TEXT NOT NULL,
  assigned_to TEXT,
  submission_timestamp TEXT NOT NULL,
  deadline_timestamp TEXT NOT NULL,
  notes_json TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  resolution_summary TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  user_id TEXT,
  user_name TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  details_json TEXT NOT NULL,
  ip_address TEXT,
  integrity_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rules_requirement ON rules(requirement_id);
CREATE INDEX IF NOT EXISTS idx_evidence_assessment ON evidence(assessment_id);
CREATE INDEX IF NOT EXISTS idx_findings_assessment ON findings(assessment_id);
CREATE INDEX IF NOT EXISTS idx_remediation_finding ON remediation_tasks(finding_id);
CREATE INDEX IF NOT EXISTS idx_data_fields_assessment ON data_fields(assessment_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_complaints_org ON complaints_regulatory(organisation_id);
