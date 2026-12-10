import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearAbrirChat } from '../abrir-chat.js';
import { preguntaDe } from '../ayudantes.js';
import { conAbrir } from './ayudantes.js';

for (const [escrito, pregunta] of [['hola', 'hola'], ['  hola \n', 'hola'], ['', ''], ['   ', ''], [7, ''], [null, ''], [undefined, ''], [['hola'], '']]) {
  test(`la pregunta de ${JSON.stringify(escrito)} es «${pregunta}»`, () => assert.equal(preguntaDe(escrito), pregunta));
}

for (const [prompt, primero] of [[' hola ', { texto: 'hola' }], ['', null], [undefined, null], ['a'.repeat(200_000), { texto: 'a'.repeat(200_000) }]]) {
  test(`con la pregunta ${JSON.stringify(prompt)?.slice(0, 20)} (${prompt?.length}) lo lanza`, async () => {
    const { lanzados, abrir } = conAbrir();
    const conexion = conexionFalsa();
    assert.equal(await abrir(conexion, { knowledge: 'demand', projects: [1], prompt }), 'chat');
    assert.deepEqual(lanzados, [[true, { conocimiento: 'demand', proyectos: [1], issue: null, primero }]]);
  });
}

test('una pregunta de más se rechaza y no lo lanza', async () => {
  const { lanzados, abrir } = conAbrir();
  const conexion = conexionFalsa();
  assert.equal(await abrir(conexion, { prompt: 'a'.repeat(200_001) }), undefined);
  assert.deepEqual([lanzados, conexion.ws.mandado], [[], [{ type: 'error', message: 'El mensaje es demasiado largo: como mucho, 200.000 caracteres.' }]]);
});

test('sin la vista Chat no lo lanza', async () => {
  const conexion = conexionFalsa();
  const pedidos = [];
  const abrir = crearAbrirChat({ permiso: async (req, vista) => { pedidos.push([req, vista]); return false; }, lanzar: () => 'chat' });
  assert.equal(await abrir(conexion, { prompt: 'hola' }), undefined);
  assert.deepEqual([pedidos, conexion.ws.mandado], [[[conexion.req, 'chat']], [{ type: 'error', message: 'No tienes el Chat.' }]]);
});
