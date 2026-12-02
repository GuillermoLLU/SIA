import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { ponerseAlDia } from '../ponerse-al-dia.js';

for (const [piezas, preguntas] of [[['a', 'b'], [['r1', { type: 'ask', requestId: 'r1' }], ['r2', { type: 'ask', requestId: 'r2' }]]], [[], []]]) {
  test(`con ${piezas.length} piezas y ${preguntas.length} preguntas`, () => {
    const mandado = [];
    ponerseAlDia(chatFalso({ piezas, preguntas: new Map(preguntas) }), (mensaje) => mandado.push(mensaje));
    assert.deepEqual(mandado, [{ type: 'transcript', reset: true, items: piezas }, ...preguntas.map(([, pregunta]) => pregunta)]);
  });
}
