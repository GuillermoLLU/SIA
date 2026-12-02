import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { seguirConSesion } from '../seguir-con-sesion.js';

for (const estado of ['needed', 'logged']) {
  test(`con la tarjeta en «${estado}» dice que ya se puede seguir, una vez`, () => {
    const chat = chatFalso({ tarjeta: { id: 'auth-1', estado } });
    seguirConSesion(chat);
    seguirConSesion(chat);
    assert.deepEqual([chat.piezas, chat.tarjeta.estado], [[{ kind: 'auth-state', id: 'auth-1', state: 'ready' }], 'ready']);
  });
}

test('sin tarjeta no dice nada', () => {
  const chat = chatFalso();
  seguirConSesion(chat);
  assert.deepEqual(chat.mandado, []);
});
