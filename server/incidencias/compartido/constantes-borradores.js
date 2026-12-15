export const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS resolve_drafts (user_id TEXT NOT NULL, issue_id TEXT NOT NULL, at TEXT NOT NULL,
    note TEXT, what TEXT, how TEXT, prevent TEXT, PRIMARY KEY (user_id, issue_id));
  CREATE TABLE IF NOT EXISTS resolve_draft_images (user_id TEXT NOT NULL, issue_id TEXT NOT NULL, n INTEGER NOT NULL,
    name TEXT NOT NULL, type TEXT, data BLOB NOT NULL, PRIMARY KEY (user_id, issue_id, n));
  CREATE TABLE IF NOT EXISTS escalate_drafts (user_id TEXT NOT NULL, issue_id TEXT NOT NULL, at TEXT NOT NULL,
    fields TEXT NOT NULL, PRIMARY KEY (user_id, issue_id));
  CREATE TABLE IF NOT EXISTS resolved_categories (issue_id TEXT NOT NULL PRIMARY KEY, category TEXT NOT NULL,
    user_id TEXT NOT NULL, at TEXT NOT NULL);`;

export const PASAR_EL_ADJUNTO = `INSERT INTO resolve_draft_images (user_id, issue_id, n, name, type, data)
  SELECT user_id, issue_id, 1, file_name, file_type, file_data FROM resolve_drafts WHERE file_data IS NOT NULL;
  UPDATE resolve_drafts SET file_name = NULL, file_type = NULL, file_data = NULL;`;
