import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiar, clic, estado, loQueSeVe, montar, pieza } from './ayudantes.js';
import { APAGADO, ENCENDIDO } from './constantes.js';

test('al arrancar, encendido: el distintivo en la barra, la tarjeta marcada, «Probar Remedy» y adónde va; apagado, nada de eso', async (t) => {
  await montar(t, [ENCENDIDO]);
  assert.deepEqual([...loQueSeVe(), pieza('detalle-del-sandbox').textContent.startsWith('Encendido:')], [true, false, true, false, 'Encendido', true]);
  await montar(t, [APAGADO]);
  assert.deepEqual(loQueSeVe(), [false, true, false, true, '']);
});

test('al abrir Configuración se vuelve a pintar; si no se puede leer, lo dice', async (t) => {
  const { abrir } = await montar(t, [APAGADO, ENCENDIDO, new Error('sin bridge')]);
  await abrir();
  assert.deepEqual(loQueSeVe()[0], true);
  await abrir();
  assert.deepEqual(estado('estado-del-sandbox'), ['no se pudo leer: sin bridge', 'settings-status bad']);
});

test('encenderlo lo guarda ya y lo pinta; apagarlo, igual; si no se puede guardar, vuelve como estaba y lo dice', async (t) => {
  const { peticiones } = await montar(t, [APAGADO, {}, {}, new Error('423')]);
  await cambiar('usar-el-sandbox', true);
  assert.deepEqual([peticiones.at(-1), loQueSeVe(), estado('estado-del-sandbox')], [['PUT', '/config', { sandbox: { on: true } }], [true, false, true, false, 'Encendido'], ['sandbox encendido ✓ — Issues y escalados leen ya del entorno de pruebas', 'settings-status ok']]);
  await cambiar('usar-el-sandbox', false);
  assert.deepEqual([loQueSeVe(), estado('estado-del-sandbox')[0]], [[false, true, false, true, ''], 'sandbox apagado ✓ — de vuelta a tus credenciales']);
  await cambiar('usar-el-sandbox', true);
  assert.deepEqual([pieza('usar-el-sandbox').checked, estado('estado-del-sandbox')], [false, ['no se pudo guardar: 423', 'settings-status bad']]);
});

test('probar Remedy: quién lee y dónde, una vez aunque se haga doble clic; si no entra, su motivo y que arranque el entorno', async (t) => {
  const { peticiones } = await montar(t, [ENCENDIDO, { ok: true, user: 'escritura', url: 'http://127.0.0.1:8008' }, new Error('No se llega a Remedy.')]);
  await clic('probar-el-sandbox');
  await clic('probar-el-sandbox', 2);
  assert.deepEqual([peticiones.filter(([metodo]) => metodo === 'POST').length, estado('estado-del-sandbox')], [1, ['conectado ✓ — escritura lee incidencias en http://127.0.0.1:8008', 'settings-status ok']]);
  await clic('probar-el-sandbox');
  assert.deepEqual(estado('estado-del-sandbox'), ['No se llega a Remedy. — ¿está arrancado npm run sandbox?', 'settings-status bad']);
});
