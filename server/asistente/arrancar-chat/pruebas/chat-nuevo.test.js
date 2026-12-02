import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatNuevo } from '../chat-nuevo.js';

for (const [caso, datos] of [['con sus datos', { sessionId: 'S1', mandar: () => {}, alCambiar: () => {} }], ['sin datos', {}]]) {
  test(`un chat nuevo ${caso} empieza sin nada dicho, preguntado ni en marcha`, () => {
    assert.deepEqual(chatNuevo(datos), {
      sessionId: datos.sessionId, mandar: datos.mandar, alCambiar: datos.alCambiar,
      piezas: [], preguntas: new Map(), aMedias: new Map(), preguntadas: new Map(), calladas: new Set(),
      modelos: [], modelo: null, esfuerzo: null, via: null,
      ocupado: false, enTurno: false, fallido: false,
      texto: '', tanda: null, pensadoEn: 0, dicho: null, pendiente: null, plazo: null, tarjeta: null,
    });
  });
}

test('dos chats no comparten nada', () => {
  const [uno, otro] = [chatNuevo({}), chatNuevo({})];
  uno.piezas.push('a');
  uno.preguntas.set('r1', {});
  assert.deepEqual([otro.piezas, otro.preguntas.size], [[], 0]);
});
