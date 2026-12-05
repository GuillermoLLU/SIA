import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../e2e.js', import.meta.url));
export const PASA = "import { test } from 'node:test';\ntest('pasa', () => {});\n";
export const FALLA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('falla', () => { assert.equal(1, 2); });\n";
export const SONDEO_MS = 50;
export const SENALES = ['SIGINT', 'SIGTERM', 'SIGHUP'];
export const ARRANCA = "import { test } from 'node:test';\nimport { spawn } from 'node:child_process';\nimport fs from 'node:fs';\nimport os from 'node:os';\ntest('arranca', async () => {\n  const hijo = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60_000)']);\n  fs.writeFileSync('marca.tmp', JSON.stringify({ hijo: hijo.pid, prueba: process.pid, temporal: os.tmpdir() }));\n  fs.renameSync('marca.tmp', 'marca');\n  await new Promise(() => { setTimeout(() => {}, 60_000); });\n});\n";
