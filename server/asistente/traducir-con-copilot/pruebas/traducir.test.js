import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import { lanzadorFalso } from '../../compartido/pruebas/ayudantes.js';
import { MODO_PROGRAMABLE } from '../../compartido/constantes.js';
import { traducirCon } from '../ayudantes-traducir.js';
import { A_DESTIEMPO, CERRADO, PLAZO_MS, SIN_SESION, SIN_TRADUCCION } from '../constantes.js';
import { encargoDe } from '../reglas.js';
import { crearTraducirConCopilot } from '../traducir-con-copilot.js';
import { copilotFalso, queTraduce } from './ayudantes.js';

const metodos = (pedidos) => pedidos.map(({ method }) => method);

test('saluda, comprueba la sesión, abre una en la carpeta temporal, manda el encargo y da la traducción; al acabar cierra Copilot', async () => {
  const { proceso, pedidos } = copilotFalso(queTraduce('  La PDA no conecta.  '));
  const traduccion = await traducirCon(proceso, 'Le PDA ne se connecte pas.');
  const [creada, mandada] = pedidos.slice(2).map(({ params }) => params);
  assert.deepEqual([traduccion, metodos(pedidos), creada.workingDirectory, creada.sessionId === mandada.sessionId, mandada.prompt, mandada.mode, proceso.muertes], ['La PDA no conecta.', ['connect', 'auth.getStatus', 'session.create', 'session.send'], os.tmpdir(), true, encargoDe('Le PDA ne se connecte pas.'), 'enqueue', 1]);
});

test('si no conoce connect, saluda con ping', async () => {
  const { proceso, pedidos } = copilotFalso(queTraduce('Hola', { sinConnect: true }));
  assert.deepEqual([await traducirCon(proceso, 'Hello'), metodos(pedidos).slice(0, 2)], ['Hola', ['connect', 'ping']]);
});

for (const cuenta of [{ isAuthenticated: false }, null]) {
  test(`sin sesión de Copilot (${JSON.stringify(cuenta)}) no traduce, lo dice y lo cierra`, async () => {
    const { proceso, pedidos } = copilotFalso(queTraduce('Hola', { cuenta }));
    await assert.rejects(traducirCon(proceso, 'Hello'), { message: SIN_SESION });
    assert.deepEqual([metodos(pedidos), proceso.muertes], [['connect', 'auth.getStatus'], 1]);
  });
}

test('si Copilot no dice nada, no hay traducción', async () => {
  const { proceso } = copilotFalso(queTraduce('   '));
  await assert.rejects(traducirCon(proceso, 'Hello'), { message: SIN_TRADUCCION });
});

test('si Copilot se cierra esperando la traducción, lo dice', async () => {
  const { proceso } = copilotFalso(({ id, method }, llega) => {
    llega({ id, result: method === 'auth.getStatus' ? { isAuthenticated: true } : {} });
    if (method === 'session.send') proceso.emit('exit', 1);
  });
  await assert.rejects(traducirCon(proceso, 'Hello'), { message: CERRADO });
});

test(`si Copilot no acaba en ${PLAZO_MS / 1000} s, lo deja, lo dice y lo cierra`, async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { proceso } = copilotFalso(() => {});
    const traduccion = traducirCon(proceso, 'Hello');
    mock.timers.tick(PLAZO_MS);
    await assert.rejects(traduccion, { message: A_DESTIEMPO });
    assert.equal(proceso.muertes, 1);
  } finally {
    mock.timers.reset();
  }
});

test('lanza Copilot en su modo programable para cada traducción', async () => {
  const { lanzar, procesos } = lanzadorFalso();
  const traducir = crearTraducirConCopilot(lanzar);
  const pendiente = traducir('Hello').catch((error) => error.message);
  procesos[0].emit('exit', 0);
  assert.deepEqual([await pendiente, procesos[0].argumentos], [CERRADO, MODO_PROGRAMABLE]);
});
