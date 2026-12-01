import { test } from 'node:test';
import assert from 'node:assert/strict';
import { opcionesMutacion } from '../opciones.js';
import { SIN_ESTILOS } from '../../compartido/constantes.js';
import { HUELLA } from './constantes.js';

test('muta el código de esas carpetas con sus unitarias, sin pruebas, y guarda lo hecho para la próxima vez', () => {
  assert.deepEqual(opcionesMutacion(['a', 'b/c']), {
    testRunner: 'tap',
    incremental: true,
    mutate: ['a/**/*.js', 'b/c/**/*.js', '!**/pruebas/**', '!**/*.test.js', '!**/*.e2e.js'],
    tap: { testFiles: ['a/**/*.test.js', 'b/c/**/*.test.js'], nodeArgs: ['--import', SIN_ESTILOS] },
    incrementalFile: `reports/mutacion/${HUELLA}.json`,
  });
});

test('las mismas carpetas en otro orden comparten lo guardado', () => {
  assert.equal(opcionesMutacion(['b/c', 'a']).incrementalFile, `reports/mutacion/${HUELLA}.json`);
});

test('carpetas distintas no comparten lo guardado', () => {
  assert.notEqual(opcionesMutacion(['a']).incrementalFile, `reports/mutacion/${HUELLA}.json`);
});
