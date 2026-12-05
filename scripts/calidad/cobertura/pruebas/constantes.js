import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../cobertura.js', import.meta.url));
export const MODULO = "import './signo.css';\nexport const signo = (x) => (x < 0 ? -1 : 1);\n";
export const ENTERA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { signo } from '../signo.js';\ntest('signos', () => { assert.equal(signo(-2), -1); assert.equal(signo(2), 1); });\n";
export const A_MEDIAS = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { signo } from '../signo.js';\ntest('positivo', () => { assert.equal(signo(2), 1); });\n";
