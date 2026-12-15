import { test } from 'node:test';
import assert from 'node:assert/strict';
import procesos from 'node:child_process';
import crypto from 'node:crypto';
import { anunciarCuentas, anunciarUrl, arrancarBridge, esperarBridge, nuevasCuentas, parLibre, puertoDe, salirAlPedirlo, salirConSenales, sinCerrarAlAcabarLaEntrada } from '../ayudantes.js';
import { bridgeLanzado, nuevos, puertoLibre, redConOcupados, servirPing, vaciarColas } from './ayudantes.js';
import { NO_VALIDOS, PARES, RANGO_BRIDGE, SONDEO_MS, SONDEOS, USO, VALIDOS } from './constantes.js';

for (const [texto, puerto] of VALIDOS) {
  test(`un puerto válido se acepta, del mínimo al máximo: ${texto}`, () => {
    assert.equal(puertoDe(['node', 'revision.js', texto]), puerto);
  });
}

for (const texto of NO_VALIDOS) {
  test(`un puerto ausente, fuera de rango o que no son cifras se rechaza con el uso: ${JSON.stringify(texto)}`, () => {
    assert.throws(() => puertoDe(['node', 'revision.js', ...(texto === undefined ? [] : [texto])]), { message: USO });
  });
}

test('dos cuentas de prueba, con claves aleatorias nuevas cada vez: Elena con todas las vistas y Luis con la contraseña por elegir', () => {
  const [elena, luis] = nuevasCuentas();
  const [otraElena, otroLuis] = nuevasCuentas();
  assert.deepEqual(elena.user, { id: '00000000-0000-4000-8000-0000000000e1', email: 'elena@sia.test', name: 'Elena', role: 'admin', views: ['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'] });
  assert.deepEqual(luis.user, { id: '00000000-0000-4000-8000-0000000000e2', email: 'luis@sia.test', name: 'Luis', role: 'agent', views: ['chat', 'metrics'], must_change_password: true });
  assert.deepEqual([elena.rol, luis.rol], ['00000000-0000-4000-8000-000000000001', null]);
  assert.deepEqual([elena.email, luis.email], ['elena@sia.test', 'luis@sia.test']);
  for (const cuenta of [elena, luis]) assert.match(cuenta.password, /^[\w-]{12}$/);
  assert.equal(new Set([elena.password, luis.password, otraElena.password, otroLuis.password]).size, 4);
});

test('el bridge encuentra primero el Copilot falso, también como orden de Windows', async (t) => {
  const { primera, limpiar } = bridgeLanzado(t, arrancarBridge);
  t.after(limpiar);
  assert.match(primera('copilot'), /^#!.+\nimport\("file:.+\/copilot-falso\.js"\);\n$/);
  assert.match(primera('copilot.cmd'), /^@".+" ".+copilot-falso\.js" %\*\r\n$/);
});

test('el par del bridge sale de su rango y se salta el que tiene ocupado uno de sus dos puertos', async (t) => {
  const sondeos = redConOcupados(t);
  const pedidos = [];
  const salidas = [PARES.ocupado, PARES.conVecinoOcupado, PARES.libre];
  t.mock.method(crypto, 'randomInt', (desde, hasta) => {
    pedidos.push([desde, hasta]);
    return salidas.shift();
  });
  assert.equal(await parLibre(), PARES.libre);
  assert.deepEqual(pedidos, [[RANGO_BRIDGE.desde, RANGO_BRIDGE.hasta], [RANGO_BRIDGE.desde, RANGO_BRIDGE.hasta], [RANGO_BRIDGE.desde, RANGO_BRIDGE.hasta]]);
  assert.deepEqual(sondeos, [PARES.ocupado, PARES.conVecinoOcupado, PARES.conVecinoOcupado + 1, PARES.libre, PARES.libre + 1].map((puerto) => [puerto, '127.0.0.1']));
});

test('esperar al bridge acaba en cuanto responde su ping', async (t) => {
  const api = await puertoLibre();
  await servirPing(t, api, 200);
  await esperarBridge(api, { exitCode: null });
});

test('un ping que responde con error no cuenta: sigue esperando', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const respuestas = [{ ok: false }, { ok: false }, { ok: true }];
  const llamadas = t.mock.method(globalThis, 'fetch', async () => respuestas.shift());
  const espera = esperarBridge(1, { exitCode: null });
  for (let vuelta = 0; vuelta < 5; vuelta += 1) {
    await vaciarColas();
    t.mock.timers.tick(SONDEO_MS);
  }
  await espera;
  assert.equal(llamadas.mock.callCount(), 3);
  assert.equal(llamadas.mock.calls[0].arguments[0], 'http://127.0.0.1:1/api/ping');
});

test('si el bridge se cae, deja de esperar sin preguntar más', async (t) => {
  const llamadas = t.mock.method(globalThis, 'fetch', async () => ({ ok: true }));
  await assert.rejects(esperarBridge(1, { exitCode: 1 }), { message: 'El bridge de revisión no arrancó.' });
  assert.equal(llamadas.mock.callCount(), 0);
});

test('si el bridge no responde, lo intenta 150 veces, una cada 100 ms, y lo dice', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const llamadas = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } }); });
  const fin = { error: null };
  esperarBridge(1, { exitCode: null }).catch((error) => { fin.error = error; });
  for (let vuelta = 0; vuelta < SONDEOS + 5 && !fin.error; vuelta += 1) {
    await vaciarColas();
    t.mock.timers.tick(SONDEO_MS - 1);
    await vaciarColas();
    assert.equal(llamadas.mock.callCount(), Math.min(vuelta + 1, SONDEOS));
    t.mock.timers.tick(1);
  }
  await vaciarColas();
  assert.equal(fin.error.message, 'El bridge de revisión no arrancó.');
  assert.equal(llamadas.mock.callCount(), SONDEOS);
});

for (const fallo of [new TypeError('fetch failed', { cause: { code: 'ECONNRESET' } }), new TypeError('roto')]) {
  test(`un fallo de red que no es «aún no escucha» se dice tal cual: ${fallo.cause?.code ?? fallo.message}`, async (t) => {
    t.mock.method(globalThis, 'fetch', async () => { throw fallo; });
    await assert.rejects(esperarBridge(1, { exitCode: null }), (error) => error === fallo);
  });
}

test('con SIGTERM o SIGINT, cierra la revisión y sale con 0', async (t) => {
  const antes = { SIGTERM: process.listeners('SIGTERM'), SIGINT: process.listeners('SIGINT') };
  const orden = [];
  salirConSenales(async () => { orden.push('cerrar'); });
  const anadidos = { SIGTERM: nuevos(antes.SIGTERM, process.listeners('SIGTERM')), SIGINT: nuevos(antes.SIGINT, process.listeners('SIGINT')) };
  t.after(() => Object.entries(anadidos).forEach(([senal, oyentes]) => oyentes.forEach((oyente) => process.off(senal, oyente))));
  const salida = t.mock.method(process, 'exit', (codigo) => { orden.push(['exit', codigo]); });
  assert.equal(anadidos.SIGTERM.length, 1);
  assert.equal(anadidos.SIGINT.length, 1);
  await anadidos.SIGTERM[0]();
  await anadidos.SIGINT[0]();
  assert.deepEqual(orden, ['cerrar', ['exit', 0], 'cerrar', ['exit', 0]]);
  assert.equal(salida.mock.callCount(), 2);
});

test('anuncia la URL con la rama del árbol', (t) => {
  const log = t.mock.method(console, 'log', () => {});
  anunciarUrl('http://localhost:1234/?ws=1234&api=1234');
  const rama = procesos.execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
  assert.deepEqual(log.mock.calls.map((llamada) => llamada.arguments), [[`SIA de revisión (rama ${rama}) en http://localhost:1234/?ws=1234&api=1234`]]);
});

test('anuncia cada cuenta con su clave y marca la de la contraseña por elegir', (t) => {
  const log = t.mock.method(console, 'log', () => {});
  anunciarCuentas([{ email: 'a@sia.test', password: 'uno', user: {} }, { email: 'b@sia.test', password: 'dos', user: { must_change_password: true } }]);
  assert.deepEqual(log.mock.calls.map((llamada) => llamada.arguments), [['  a@sia.test · uno'], ['  b@sia.test · dos (contraseña por elegir)']]);
});

test('al escribirle salir por la entrada, aunque llegue a trozos, cierra una sola vez y sale con 0', async (t) => {
  const antes = process.stdin.listeners('data');
  const orden = [];
  t.mock.method(process.stdin, 'resume', () => process.stdin);
  const salida = t.mock.method(process, 'exit', (codigo) => { orden.push(['exit', codigo]); });
  salirAlPedirlo(async () => { orden.push('cerrar'); });
  const [leer] = nuevos(antes, process.stdin.listeners('data'));
  t.after(() => process.stdin.off('data', leer));
  leer(Buffer.from('otra cosa\nsa'));
  assert.deepEqual(orden, []);
  leer(Buffer.from('lir\n'));
  await new Promise((listo) => setImmediate(listo));
  assert.deepEqual([orden, salida.mock.callCount(), process.stdin.listeners('data').includes(leer)], [['cerrar', ['exit', 0]], 1, false]);
});

test('quita los cierres por el fin de la entrada que se pusieron después, y deja los de antes', (t) => {
  const deAntes = () => {};
  const nuevo = () => {};
  process.stdin.on('end', deAntes);
  t.after(() => process.stdin.off('end', deAntes));
  const antes = process.stdin.listeners('end');
  process.stdin.on('end', nuevo);
  sinCerrarAlAcabarLaEntrada(antes);
  assert.deepEqual([process.stdin.listeners('end').includes(deAntes), process.stdin.listeners('end').includes(nuevo)], [true, false]);
});
