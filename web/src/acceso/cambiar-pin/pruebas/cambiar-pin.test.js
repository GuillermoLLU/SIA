import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escribir, tecla, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { apiFalsa, montar, rellenar } from './ayudantes.js';
import { CON_PIN, SIN_PIN } from './constantes.js';

test('pinta la sección de Seguridad en su panel', (t) => {
  const { campo } = montar(t, apiFalsa(SIN_PIN).api);
  assert.equal(campo('titulo-del-bloqueo').textContent, 'Bloqueo de pantalla');
  assert.equal(campo('explicacion-del-bloqueo').textContent, 'El PIN de 4 dígitos con el que se bloquea. Se guarda solo en esta máquina.');
  assert.equal(campo('pin-actual').placeholder, 'PIN actual');
  assert.equal(campo('pin-actual').hidden, true);
  assert.equal(campo('pin-nuevo').placeholder, 'PIN (4 dígitos)');
  assert.equal(campo('repetir-pin-nuevo').placeholder, 'repite el PIN');
  for (const id of ['pin-actual', 'pin-nuevo', 'repetir-pin-nuevo']) {
    assert.equal(campo(id).type, 'password');
    assert.equal(campo(id).hasAttribute('maxlength'), false);
  }
  assert.equal(campo('guardar-pin').textContent, 'Guardar');
  assert.equal(campo('aviso-del-pin').className, 'settings-status');
});

test('al abrir Configuración sin PIN: sin el actual, para elegir uno', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  await sesion.abrirConfiguracion();
  assert.deepEqual(llamadas, [['/lock']]);
  assert.equal(sesion.campo('pin-actual').hidden, true);
  assert.equal(sesion.campo('pin-nuevo').placeholder, 'PIN (4 dígitos)');
  assert.equal(sesion.campo('guardar-pin').textContent, 'Guardar');
});

test('al abrir Configuración con PIN: con el actual, para cambiarlo', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN).api);
  await sesion.abrirConfiguracion();
  assert.equal(sesion.campo('pin-actual').hidden, false);
  assert.equal(sesion.campo('pin-nuevo').placeholder, 'PIN nuevo (4 dígitos)');
  assert.equal(sesion.campo('guardar-pin').textContent, 'Cambiar PIN');
});

test('al abrir Configuración, se vacía lo escrito y el aviso', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN).api);
  rellenar(sesion, { actual: '1', nuevo: '2', repetido: '3' });
  await sesion.guardar();
  await sesion.abrirConfiguracion();
  for (const id of ['pin-actual', 'pin-nuevo', 'repetir-pin-nuevo']) assert.equal(sesion.campo(id).value, '');
  assert.equal(sesion.campo('aviso-del-pin').textContent, '');
  assert.equal(sesion.campo('aviso-del-pin').className, 'settings-status');
});

test('si no se puede leer el candado, lo dice', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN, { fallaEstado: { status: 503, message: 'Sin conexión' } }).api);
  await sesion.abrirConfiguracion();
  assert.equal(sesion.campo('aviso-del-pin').textContent, 'No se pudo leer el estado del candado.');
  assert.equal(sesion.campo('aviso-del-pin').className, 'settings-status bad');
});

test('el largo del PIN lo dice el bridge', async (t) => {
  const { api, llamadas } = apiFalsa({ ...CON_PIN, len: 6 });
  const sesion = montar(t, api);
  await sesion.abrirConfiguracion();
  assert.equal(sesion.campo('pin-nuevo').placeholder, 'PIN nuevo (6 dígitos)');
  rellenar(sesion, { actual: '1234', nuevo: '1234', repetido: '1234' });
  await sesion.guardar();
  assert.equal(sesion.campo('aviso-del-pin').textContent, 'El PIN son 6 dígitos.');
  assert.deepEqual(llamadas, [['/lock']]);
});

test('sin el PIN nuevo no se guarda y dice el motivo', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  await sesion.guardar();
  assert.equal(sesion.campo('aviso-del-pin').textContent, 'Escribe el PIN nuevo y la repetición.');
  assert.equal(sesion.campo('aviso-del-pin').className, 'settings-status bad');
  assert.deepEqual(llamadas, []);
});

test('si ya hay PIN, sin el actual no se guarda y dice que falta', async (t) => {
  const { api, llamadas } = apiFalsa(CON_PIN);
  const sesion = montar(t, api);
  await sesion.abrirConfiguracion();
  rellenar(sesion, { nuevo: '5678', repetido: '5678' });
  await sesion.guardar();
  assert.deepEqual([sesion.campo('aviso-del-pin').textContent, llamadas], ['Escribe el PIN actual.', [['/lock']]]);
});

test('con los dos PIN distintos no se guarda y dice el motivo', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  rellenar(sesion, { nuevo: '1234', repetido: '1235' });
  await sesion.guardar();
  assert.equal(sesion.campo('aviso-del-pin').textContent, 'Los dos PIN no coinciden.');
  assert.deepEqual(llamadas, []);
});

test('guardar un PIN nuevo: lo manda con el actual, relee el candado y lo confirma', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  rellenar(sesion, { nuevo: '1234', repetido: '1234' });
  await sesion.guardar();
  assert.deepEqual(llamadas, [['/lock/key', { method: 'PUT', body: { key: '1234', current: '' } }], ['/lock']]);
  assert.deepEqual(sesion.avisos, ['PIN de bloqueo guardado']);
  assert.equal(sesion.campo('guardar-pin').textContent, 'Cambiar PIN');
  assert.equal(sesion.campo('pin-nuevo').value, '');
});

test('cambiar el PIN manda el actual', async (t) => {
  const { api, llamadas } = apiFalsa(CON_PIN);
  const sesion = montar(t, api);
  rellenar(sesion, { actual: '1234', nuevo: '5678', repetido: '5678' });
  await sesion.guardar();
  assert.deepEqual(llamadas[0], ['/lock/key', { method: 'PUT', body: { key: '5678', current: '1234' } }]);
});

test('si el bridge no lo guarda, dice su motivo y no lo confirma', async (t) => {
  const sesion = montar(t, apiFalsa(CON_PIN, { fallaGuardar: { status: 403, message: 'El PIN actual no es correcto.' } }).api);
  rellenar(sesion, { actual: '0000', nuevo: '5678', repetido: '5678' });
  await sesion.guardar();
  assert.equal(sesion.campo('aviso-del-pin').textContent, 'El PIN actual no es correcto.');
  assert.equal(sesion.campo('aviso-del-pin').className, 'settings-status bad');
  assert.deepEqual(sesion.avisos, []);
});

for (const id of ['pin-actual', 'pin-nuevo', 'repetir-pin-nuevo']) {
  test(`Intro en ${id} guarda; otra tecla no`, async (t) => {
    const { api, llamadas } = apiFalsa(SIN_PIN);
    const sesion = montar(t, api);
    rellenar(sesion, { nuevo: '1234', repetido: '1234' });
    tecla(sesion.campo(id), 'a');
    await vaciarColas();
    assert.deepEqual(llamadas, []);
    tecla(sesion.campo(id), 'Enter');
    await vaciarColas();
    assert.equal(llamadas[0][0], '/lock/key');
  });
}

test('guardar dos veces seguidas lo guarda una sola vez; terminado, se puede volver a guardar', async (t) => {
  const { api, llamadas } = apiFalsa(SIN_PIN);
  const sesion = montar(t, api);
  rellenar(sesion, { nuevo: '1234', repetido: '1234' });
  sesion.campo('guardar-pin').click();
  sesion.campo('guardar-pin').click();
  await vaciarColas();
  assert.equal(llamadas.filter(([ruta]) => ruta === '/lock/key').length, 1);
  rellenar(sesion, { actual: '1234', nuevo: '5678', repetido: '5678' });
  await sesion.guardar();
  assert.equal(llamadas.filter(([ruta]) => ruta === '/lock/key').length, 2);
});

for (const id of ['pin-actual', 'pin-nuevo', 'repetir-pin-nuevo']) {
  test(`en ${id} lo escrito o pegado se queda tal cual, sin cortarlo`, (t) => {
    const sesion = montar(t, apiFalsa(SIN_PIN).api);
    escribir(sesion.campo(id), '56789999ab');
    assert.equal(sesion.campo(id).value, '56789999ab');
  });
}

for (const pin of ['56789999', '12345', '12ab', 'abcd']) {
  test(`un PIN nuevo pegado de más o con letras no se guarda y dice el motivo: ${pin}`, async (t) => {
    const { api, llamadas } = apiFalsa(CON_PIN);
    const sesion = montar(t, api);
    rellenar(sesion, { actual: '1234', nuevo: pin, repetido: pin });
    await sesion.guardar();
    assert.equal(sesion.campo('aviso-del-pin').textContent, 'El PIN son 4 dígitos.');
    assert.equal(sesion.campo('aviso-del-pin').className, 'settings-status bad');
    assert.deepEqual(llamadas, []);
    assert.deepEqual(sesion.avisos, []);
  });
}
