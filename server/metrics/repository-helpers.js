export const q = (name) => `"${name.replaceAll('"', '""')}"`;

export const dated = (fn, c) => `(SELECT ${fn}(${c}) FROM incidents WHERE ${c} GLOB '[0-9][0-9][0-9][0-9]-*')`;

export const index = (db, name) => db.exec(`CREATE INDEX IF NOT EXISTS ${q(`incidents_${name}`)} ON incidents (${q(name)})`);

export const bump = (db) => db.prepare('INSERT INTO repo_version (id, n) VALUES (1, 1) ON CONFLICT (id) DO UPDATE SET n = n + 1').run();
