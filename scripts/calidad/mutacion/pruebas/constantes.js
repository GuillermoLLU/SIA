import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../mutacion.js', import.meta.url));
export const HUELLA = createHash('sha256').update('a\nb/c').digest('hex');
export const MODULO = "import './doble.css';\nexport const doble = (x) => x * 2;\n";
export const DETECTA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { doble } from '../doble.js';\ntest('doble', () => { assert.equal(doble(3), 6); });\n";
export const NO_DETECTA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { doble } from '../doble.js';\ntest('doble de cero', () => { assert.equal(typeof doble(0), 'number'); });\n";
