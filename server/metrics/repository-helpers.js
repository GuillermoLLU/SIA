export const q = (name) => `"${name.replaceAll('"', '""')}"`;

export const dated = (fn, c) => `(SELECT ${fn}(${c}) FROM incidents WHERE ${c} GLOB '[0-9][0-9][0-9][0-9]-*')`;

export const index = (db, name) => db.exec(`CREATE INDEX IF NOT EXISTS ${q(`incidents_${name}`)} ON incidents (${q(name)})`);
