import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { abiertoFalso, socketFalso } from '../../compartido/pruebas/ayudantes-socket.js';
import { ponerseAlDia } from '../ponerse-al-dia.js';

for (const [piezas, preguntas] of [[['a', 'b'], [['r1', { type: 'ask', requestId: 'r1' }], ['r2', { type: 'ask', requestId: 'r2' }]]], [[], []]]) {
  test(`con ${piezas.length} piezas y ${preguntas.length} preguntas`, () => {
    const ws = socketFalso();
    ponerseAlDia(abiertoFalso({ ws, chat: chatFalso({ piezas, preguntas: new Map(preguntas) }), meta: { knowledge: 'auto', model: 'sol', effort: 'high', modelVia: 'Luna', models: [1] } }));
    assert.deepEqual(ws.mandado, [{ type: 'transcript', reset: true, items: piezas }, ...preguntas.map(([, pregunta]) => pregunta), { type: 'meta', model: 'sol', effort: 'high', modelVia: 'Luna', models: [1] }]);
  });
}
