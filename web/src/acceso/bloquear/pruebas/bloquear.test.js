import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuerpoElegirPin } from '../ayudantes.js';
import { escribir, vaciarColas } from '../../compartido/pruebas/ayudantes-dom.js';
import { apiFalsa, elegir, montar } from './ayudantes.js';
import { CON_PIN, SIN_PIN } from './constantes.js';

test('con PIN: echa el candado, abre la puerta y, al volver, avisa', async (t) => {
  const { api, llamadas } = apiFalsa(CON_PIN);
  const sesion = montar(t, api);
  await sesion.pulsar();
  assert.deepEqual(llamadas, [['/lock'], ['/lock/on', { method: 'POST' }]]);
  assert.deepEqual(sesion.aperturas, [{ largo: 4 }]);
  assert.deepEqual(sesion.vueltas, [1]);
  assert.deepEqual(sesion.abiertos, []);
});

test('la primera vez pide elegir el PIN, con el foco en el primer campo', async (t) => {
  const sesion = montar(t, apiFalsa(SIN_PIN).api);
  await sesion.pulsar();
  assert.deepEqual(sesion.abiertos, [{ title: 'Elige tu PIN de bloqueo', okLabel: 'Guardar y bloquear', centered: true, bodyHTML: cuerpoElegirPin(4, '') }]);
  assert.equal(document.activeElement, document.getElementById('lock-dlg-1'));
});

test('la primera vez, elegido el PIN, bloquea con él', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  await sesion.pulsar();
  await elegir(sesion, '1234', '1234');
  assert.deepEqual(llamadas, [['/lock'], ['/lock/on', { method: 'POST', body: { key: '1234' } }]]);
  assert.deepEqual(sesion.aperturas, [{ largo: 4 }]);
  assert.deepEqual(sesion.vueltas, [1]);
});

test('al elegir, lo escrito o pegado se queda tal cual, sin cortarlo', async (t) => {
  const sesion = montar(t, apiFalsa(SIN_PIN).api);
  await sesion.pulsar();
  const [uno, dos] = [document.getElementById('lock-dlg-1'), document.getElementById('lock-dlg-2')];
  escribir(uno, '56789999');
  escribir(dos, '1a2b');
  assert.equal(uno.value, '56789999');
  assert.equal(dos.value, '1a2b');
});

for (const pin of ['56789999', '12ab']) {
  test(`un PIN pegado de más o con letras vuelve a pedirlo con el motivo y no bloquea: ${pin}`, async (t) => {
    const { api, llamadas } = apiFalsa(SIN_PIN);
    const sesion = montar(t, api);
    await sesion.pulsar();
    await elegir(sesion, pin, pin);
    assert.equal(sesion.abiertos[1].bodyHTML, cuerpoElegirPin(4, 'El PIN son 4 dígitos.'));
    assert.deepEqual(llamadas, [['/lock']]);
    assert.deepEqual(sesion.aperturas, []);
  });
}

test('si cancela al elegir, no bloquea', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  await sesion.pulsar();
  await sesion.responder(false);
  assert.deepEqual(llamadas, [['/lock']]);
  assert.deepEqual(sesion.aperturas, []);
  assert.deepEqual(sesion.vueltas, []);
});

test('un PIN corto vuelve a pedirlo con el motivo', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  await sesion.pulsar();
  await elegir(sesion, '12', '12');
  assert.equal(sesion.abiertos.length, 2);
  assert.equal(sesion.abiertos[1].bodyHTML, cuerpoElegirPin(4, 'El PIN son 4 dígitos.'));
  assert.deepEqual(llamadas, [['/lock']]);
});

test('dos PIN distintos vuelven a pedirlo con el motivo, y al acertar bloquea', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  await sesion.pulsar();
  await elegir(sesion, '1234', '1235');
  assert.equal(sesion.abiertos[1].bodyHTML, cuerpoElegirPin(4, 'Los dos PIN no coinciden.'));
  await elegir(sesion, '5678', '5678');
  assert.deepEqual(llamadas.at(-1), ['/lock/on', { method: 'POST', body: { key: '5678' } }]);
});

test('el largo del PIN lo dice el bridge', async (t) => {
  const { api, llamadas } = apiFalsa({ ...SIN_PIN, len: 6 });
  const sesion = montar(t, api);
  await sesion.pulsar();
  assert.equal(document.getElementById('lock-dlg-1').placeholder, 'PIN (6 dígitos)');
  await elegir(sesion, '1234', '1234');
  assert.equal(sesion.abiertos[1].bodyHTML, cuerpoElegirPin(6, 'El PIN son 6 dígitos.'));
  await elegir(sesion, '123456', '123456');
  assert.deepEqual(llamadas.at(-1), ['/lock/on', { method: 'POST', body: { key: '123456' } }]);
  assert.deepEqual(sesion.aperturas, [{ largo: 6 }]);
});

test('un SIA sin candado lo explica y no bloquea', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN, { fallaEstado: { status: 404, message: 'no encontrado' } }).api);
  await sesion.pulsar();
  assert.deepEqual(sesion.avisos, [['No se puede bloquear', 'El SIA al que está conectada esta ventana es de una versión anterior y no tiene bloqueo de pantalla.']]);
  assert.deepEqual(sesion.aperturas, []);
});

test('si no se puede consultar el candado, lo dice escapado y no bloquea', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN, { fallaEstado: { status: 503, message: 'Sin <b>red</b>' } }).api);
  await sesion.pulsar();
  assert.deepEqual(sesion.avisos, [['No se puede bloquear', 'Sin &lt;b&gt;red&lt;/b&gt;']]);
  assert.deepEqual(sesion.aperturas, []);
});

test('si el bridge no echa el candado, lo dice escapado y no abre la puerta', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN, { fallaBloqueo: { status: 401, message: 'Inicia <sesión>' } }).api);
  await sesion.pulsar();
  assert.deepEqual(sesion.avisos, [['No se pudo bloquear', 'Inicia &lt;sesión&gt;']]);
  assert.deepEqual(sesion.aperturas, []);
  assert.deepEqual(sesion.vueltas, []);
});

test('pulsar dos veces seguidas bloquea una sola vez; terminado, se puede volver a bloquear', async (t) => {
  const { api, llamadas } = apiFalsa(CON_PIN);
  const sesion = montar(t, api);
  const boton = document.querySelector('button');
  boton.click();
  boton.click();
  await vaciarColas();
  assert.equal(llamadas.filter(([ruta]) => ruta === '/lock').length, 1);
  await sesion.pulsar();
  assert.equal(llamadas.filter(([ruta]) => ruta === '/lock').length, 2);
});
