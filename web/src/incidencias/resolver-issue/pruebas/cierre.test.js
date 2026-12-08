import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeResuelta, estaBloqueado, mensajeDelInforme, respuestaDe } from '../ayudantes-cierre.js';
import { COMPROBADO } from './constantes.js';

test('no se puede resolver si faltan notas del método', () => {
  assert.deepEqual([estaBloqueado(COMPROBADO), estaBloqueado({ ...COMPROBADO, missing: ['Análisis'] })], [false, true]);
});

test('lo escrito en una pregunta, para el mensaje al centro: sin fichas de imagen ni espacios al final de cada línea', () => {
  assert.deepEqual([respuestaDe(' Se paró [imagen1] la cola [imagen12]  \nya va\t\n'), respuestaDe('')], ['Se paró  la cola\nya va', '']);
});

test('el mensaje del informe: sin más de una línea en blanco seguida', () => {
  assert.equal(mensajeDelInforme('\nHola,\n\n\n\nQué ha ocurrido\nAlgo\n\n'), 'Hola,\n\nQué ha ocurrido\nAlgo');
});

test('al acabar: el aviso del bridge, o que está resuelta en Remedy o, sin él, en SIA', () => {
  assert.deepEqual([avisoDeResuelta({ resolved: true, warning: 'ojo' }), avisoDeResuelta({ resolved: true }), avisoDeResuelta({ resolved: false })], [
    'ojo', 'Resuelta en Remedy (acción adicional innecesaria), con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública).', 'Resuelta, con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública). Sin Remedy conectado, se queda en SIA.',
  ]);
});

test('el mensaje del informe, sin los espacios a los lados de cada línea', () => {
  assert.equal(mensajeDelInforme('  Hola,  \n\t Ya está\t'), 'Hola,\nYa está');
});

test('tres saltos seguidos también son una sola línea en blanco', () => {
  assert.equal(mensajeDelInforme('a\n\n\nb'), 'a\n\nb');
});
