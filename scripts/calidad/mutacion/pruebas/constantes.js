import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../mutacion.js', import.meta.url));
export const PAQUETE = '{"type":"module"}';
export const MODULO = 'export const doble = (x) => x * 2;\n';
export const DETECTA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { doble } from '../doble.js';\ntest('doble', () => { assert.equal(doble(3), 6); });\n";
export const NO_DETECTA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { doble } from '../doble.js';\ntest('doble de cero', () => { assert.equal(doble(0), 0); });\n";
export const FALLA = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('falla', () => { assert.equal(1, 2); });\n";
export const ESPERA = "import { test } from 'node:test';\nimport { doble } from '../doble.js';\ntest('espera', () => new Promise((listo) => { if (doble(3) === 6) listo(); }));\n";
export const CON_RELOJ = "import { mock, test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { doble } from '../doble.js';\ntest('doble del año', () => { mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 0, 1) }); try { assert.equal(doble(new Date().getUTCFullYear()), 4052); } finally { mock.timers.reset(); } });\n";
export const MUTANTES = "export const MUTANTES = [{ fichero: '../doble.js', busca: 'x * 2', cambia: 'x / 2', pruebas: ['./doble.test.js'] }];\n";
export const MUTANTE_SIN_SITIO = "export const MUTANTES = [{ fichero: '../doble.js', busca: 'x * 3', cambia: 'x / 2', pruebas: ['./doble.test.js'] }];\n";
export const MARCA_M1 = 'mutante=m1';
export const FUENTE_M1 = 'mutada';
export const URL_M1 = 'file:///p/doble.js';
export const MODULO_CON_HOJA = "import './doble.css';\nexport const doble = (x) => x * 2;\n";
export const HOJA = '.doble { color: red; }\n';
