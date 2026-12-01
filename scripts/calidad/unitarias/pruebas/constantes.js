import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../unitarias.js', import.meta.url));
export const PASA = "import { test } from 'node:test';\nimport './vista.css';\ntest('pasa', () => {});\n";
export const FALLA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('falla', () => { assert.equal(1, 2); });\n";
