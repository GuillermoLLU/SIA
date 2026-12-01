import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { asentar } from '../../compartido/pruebas/ayudantes-dom.js';
import { sinRed } from '../../compartido/pruebas/ayudantes-red.js';
import { abrirEleccion, guardar } from './ayudantes.js';
import { CAMBIAR, GUARDA, INCOMPLETAS, NUEVA } from './constantes.js';

test('quien no tiene que cambiar la contraseña sigue sin puerta, sin tema y sin preguntar', async (t) => {
  const usuario = { id: 'u2', email: 'x@sia.test', name: 'X' };
  const { llamadas, temas, resultado, p } = await abrirEleccion(t, { usuario });
  assert.equal(resultado.usuario, usuario);
  assert.equal(p.el, null);
  assert.deepEqual(temas, []);
  assert.deepEqual(llamadas, []);
});

test('con la contraseña puesta por un admin: pinta el tema y tapa la app con los dos campos, la política y el foco en el primero', async (t) => {
  const { temas, resultado, p } = await abrirEleccion(t);
  assert.deepEqual(temas, ['tema']);
  assert.equal(resultado.usuario, null);
  assert.equal(document.body.classList.contains('locked'), true);
  assert.equal(document.querySelector('.app').inert, true);
  assert.equal(p.form.className, 'lock-card login-card login-password');
  assert.equal(p.form.querySelector('.lock-logo').getAttribute('aria-label'), 'SIA');
  assert.equal(p.el.querySelector('.lock-corp').getAttribute('aria-label'), 'Inditex');
  assert.equal(p.form.querySelector('.login-hint').textContent, 'Mínimo 6 caracteres.');
  assert.equal(p.clave.getAttribute('autocomplete'), 'new-password');
  assert.equal(p.repetida.getAttribute('autocomplete'), 'new-password');
  assert.equal(p.clave.hasAttribute('maxlength'), false);
  assert.equal(document.activeElement, p.clave);
});

for (const [clave, repetida, mensaje] of INCOMPLETAS) {
  test(`lo que falta o no coincide se dice y no se manda: ${JSON.stringify([clave.length, repetida.length])} → ${mensaje}`, async (t) => {
    const { llamadas, p } = await abrirEleccion(t, { rutas: GUARDA });
    await guardar(p, clave, repetida);
    assert.equal(p.mensaje.textContent, mensaje);
    assert.equal(p.form.classList.contains('bad'), true);
    assert.deepEqual(llamadas, []);
  });
}

test('guardar manda la contraseña tal cual con la sesión, deja de tapar la app y sigue sin la marca de cambiarla', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const token = randomUUID();
  const { llamadas, resultado, p } = await abrirEleccion(t, { rutas: GUARDA, token });
  p.mensaje.textContent = 'algo de antes';
  const evento = await guardar(p, ` ${NUEVA} `, ` ${NUEVA} `);
  assert.equal(evento.defaultPrevented, true);
  assert.deepEqual(llamadas.map(({ clave, cabeceras, cuerpo }) => [clave, cabeceras['X-SIA-Auth'], cuerpo]), [['POST /api/auth/password', token, { password: ` ${NUEVA} ` }]]);
  assert.equal(p.mensaje.textContent, '');
  assert.equal(p.boton.disabled, false);
  assert.equal(p.el.classList.contains('leaving'), true);
  t.mock.timers.tick(219);
  await asentar();
  assert.equal(resultado.usuario, null);
  t.mock.timers.tick(1);
  await asentar();
  assert.deepEqual(resultado.usuario, { ...CAMBIAR, must_change_password: false });
  assert.equal(document.querySelector('.lock-gate'), null);
  assert.equal(document.body.classList.contains('locked'), false);
  assert.equal(document.querySelector('.app').inert, false);
});

test('mientras guarda, el botón se apaga y guardar otra vez no repite la petición', async (t) => {
  const pendiente = { acabar: null };
  const { llamadas, p } = await abrirEleccion(t, { rutas: { 'POST /api/auth/password': () => new Promise((acabar) => { pendiente.acabar = acabar; }) } });
  await guardar(p, NUEVA, NUEVA);
  assert.equal(p.boton.disabled, true);
  await guardar(p, NUEVA, NUEVA);
  pendiente.acabar({ status: 400, body: { error: 'La contraseña necesita 6 caracteres o más.' } });
  await asentar();
  assert.equal(llamadas.length, 1);
  assert.equal(p.boton.disabled, false);
  assert.equal(p.mensaje.textContent, 'La contraseña necesita 6 caracteres o más.');
  assert.equal(p.form.classList.contains('bad'), true);
  await guardar(p, NUEVA, NUEVA);
  assert.equal(llamadas.length, 2);
});

test('lo que el bridge no admite (de más, de menos) se rechaza con su motivo, sin recortarlo', async (t) => {
  const larga = 'x'.repeat(1025);
  const { llamadas, p } = await abrirEleccion(t, { rutas: { 'POST /api/auth/password': () => ({ status: 400, body: { error: 'La contraseña admite como mucho 1024 caracteres.' } }) } });
  await guardar(p, larga, larga);
  assert.equal(llamadas[0].cuerpo.password, larga);
  assert.equal(p.mensaje.textContent, 'La contraseña admite como mucho 1024 caracteres.');
  assert.equal(document.body.classList.contains('locked'), true);
});

test('mínimo y máximo: una contraseña de 6 y de 1024 caracteres se manda tal cual', async (t) => {
  const { llamadas, p } = await abrirEleccion(t, { rutas: { 'POST /api/auth/password': () => ({ status: 400, body: { error: 'x' } }) } });
  await guardar(p, '123456', '123456');
  await guardar(p, 'z'.repeat(1024), 'z'.repeat(1024));
  assert.deepEqual(llamadas.map(({ cuerpo }) => cuerpo.password.length), [6, 1024]);
});

test('una contraseña de menos se rechaza con el motivo del bridge', async (t) => {
  const { p } = await abrirEleccion(t, { rutas: { 'POST /api/auth/password': () => ({ status: 400, body: { error: 'La contraseña necesita 6 caracteres o más.' } }) } });
  await guardar(p, '12345', '12345');
  assert.equal(p.mensaje.textContent, 'La contraseña necesita 6 caracteres o más.');
});

test('si el bridge falla sin decir por qué, da el motivo de serie', async (t) => {
  const { p } = await abrirEleccion(t, { rutas: { 'POST /api/auth/password': () => ({ status: 500, body: {} }) } });
  await guardar(p, NUEVA, NUEVA);
  assert.equal(p.mensaje.textContent, 'No se pudo cambiar la contraseña.');
});

test('sin bridge, lo dice y se puede volver a intentar', async (t) => {
  const { p } = await abrirEleccion(t, { rutas: { 'POST /api/auth/password': sinRed } });
  await guardar(p, NUEVA, NUEVA);
  assert.equal(p.mensaje.textContent, 'Sin conexión con SIA.');
  assert.equal(p.boton.disabled, false);
});
