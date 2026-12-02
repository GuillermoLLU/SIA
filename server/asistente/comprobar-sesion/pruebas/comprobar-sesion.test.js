import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearComprobarSesion } from '../comprobar-sesion.js';

for (const [cuenta, seguidos, mandado] of [[{ ok: true, loggedIn: true }, [true], []], [{ ok: true, loggedIn: false }, [], [{ type: 'auth-check', ok: false }]], [{ ok: false, loggedIn: false }, [], [{ type: 'auth-check', ok: false }]]]) {
  test(`con la cuenta ${JSON.stringify(cuenta)}`, async () => {
    const chat = chatFalso();
    const siguen = [];
    await crearComprobarSesion({ verCuenta: async () => cuenta, seguir: (suyo) => siguen.push(suyo === chat) })(chat);
    assert.deepEqual([siguen, chat.mandado], [seguidos, mandado]);
  });
}
