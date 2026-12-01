import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { asentar } from '../../compartido/pruebas/ayudantes-dom.js';
import { sinRed } from '../../compartido/pruebas/ayudantes-red.js';
import { abrirInicio, arrastrar, enviar, espiarFocos, llamadasA, pulsarEn, pulsarS } from './ayudantes.js';
import { CLAVE, ELENA, ENTRA, SESION_VALIDA, SIN_VPN, TOKEN, VACIOS } from './constantes.js';

test('con una sesión guardada que vale, entra sin puerta ni tema y pregunta con su token y con plazo', async (t) => {
  const token = randomUUID();
  const { llamadas, temas, resultado, p } = await abrirInicio(t, { rutas: SESION_VALIDA, antes: (ventana) => ventana.localStorage.setItem('sia-auth', token) });
  assert.deepEqual(resultado.usuario, ELENA);
  assert.equal(p.el, null);
  assert.deepEqual(temas, []);
  assert.deepEqual(llamadas, [{ clave: 'GET /api/auth/me', cabeceras: { 'X-SIA-Auth': token }, cuerpo: undefined, conPlazo: true }]);
});

test('sin sesión guardada no pregunta: pinta el tema y tapa la app con la S, que tiene el foco', async (t) => {
  const { llamadas, temas, p } = await abrirInicio(t);
  assert.deepEqual(llamadas, []);
  assert.deepEqual(temas, ['tema']);
  assert.equal(document.body.classList.contains('locked'), true);
  assert.equal(document.querySelector('.app').inert, true);
  assert.equal(document.activeElement, p.abridor);
  assert.equal(p.form.inert, true);
  assert.equal(p.aviso.inert, true);
  assert.equal(p.el.querySelector('.lock-corp').getAttribute('aria-label'), 'Inditex');
  assert.equal(p.abridor.querySelector('.lock-logo').getAttribute('aria-label'), 'SIA');
  assert.equal(p.dev, null);
});

test('una sesión guardada que ya no vale se olvida y sale la puerta', async (t) => {
  const { ventana, temas, p } = await abrirInicio(t, {
    rutas: { 'GET /api/auth/me': () => ({ status: 401, body: { error: 'sin sesión' } }) },
    antes: (v) => v.sessionStorage.setItem('sia-auth', randomUUID()),
  });
  assert.equal(ventana.sessionStorage.getItem('sia-auth'), null);
  assert.deepEqual(temas, ['tema']);
  assert.ok(p.abridor);
});

for (const [motivo, ruta] of [['sin bridge', sinRed], ['con otro fallo', () => ({ status: 503, body: { error: 'Sin conexión con la base de la instancia.' } })], ['sin usuario en la respuesta', () => ({ status: 200, body: {} })]]) {
  test(`${motivo}, sale la puerta y el token guardado se conserva`, async (t) => {
    const token = randomUUID();
    const { ventana, p } = await abrirInicio(t, { rutas: { 'GET /api/auth/me': ruta }, antes: (v) => v.localStorage.setItem('sia-auth', token) });
    assert.equal(ventana.localStorage.getItem('sia-auth'), token);
    assert.ok(p.abridor);
  });
}

test('el último email que entró aparece escrito, tal cual y escapado', async (t) => {
  const email = '"><img src=x onerror=alert(1)>@sia.test';
  const { p } = await abrirInicio(t, { antes: (v) => v.localStorage.setItem('sia-auth-email', email) });
  assert.equal(p.email.value, email);
  assert.equal(p.el.querySelector('img'), null);
});

test('la S comprueba el equipo y abre el formulario con el foco en el email', async (t) => {
  const { llamadas, p } = await abrirInicio(t);
  await pulsarS(p);
  assert.deepEqual(llamadasA(llamadas, 'POST /api/auth/check').map((llamada) => llamada.conPlazo), [true]);
  assert.equal(p.escena.classList.contains('open'), true);
  assert.equal(p.escena.classList.contains('checking'), false);
  assert.equal(p.form.inert, false);
  assert.equal(p.abridor.inert, true);
  assert.equal(document.activeElement, p.email);
});

test('con el email recordado, el foco va a la contraseña', async (t) => {
  const { p } = await abrirInicio(t, { antes: (v) => v.localStorage.setItem('sia-auth-email', ELENA.email) });
  await pulsarS(p);
  assert.equal(document.activeElement, p.clave);
});

test('pulsar la S varias veces mientras comprueba lo comprueba una sola vez', async (t) => {
  const pendiente = { acabar: null };
  const { llamadas, p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => new Promise((acabar) => { pendiente.acabar = acabar; }) } });
  p.abridor.click();
  await asentar();
  assert.equal(p.escena.classList.contains('checking'), true);
  p.abridor.click();
  p.abridor.click();
  pendiente.acabar({ status: 200, body: { ok: true } });
  await asentar();
  assert.equal(llamadasA(llamadas, 'POST /api/auth/check').length, 1);
  assert.equal(p.escena.classList.contains('checking'), false);
});

test('sin VPN, en lugar del formulario sale el aviso con «Reintentar» enfocado', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  await pulsarS(p);
  assert.equal(p.escena.classList.contains('warn'), true);
  assert.equal(p.escena.classList.contains('open'), false);
  assert.equal(p.aviso.inert, false);
  assert.equal(p.form.inert, true);
  assert.equal(p.abridor.inert, true);
  assert.match(p.aviso.querySelector('.net-warn-title').textContent, /VPN/);
  assert.equal(document.activeElement, p.aviso.querySelector('[data-net-retry]'));
  assert.equal(p.aviso.classList.contains('bad'), false);
});

test('«Reintentar» se apaga mientras comprueba; si sigue faltando, el aviso se sacude; si ya está, abre el formulario', async (t) => {
  const respuestas = [SIN_VPN, SIN_VPN];
  const pendiente = { acabar: null };
  const { llamadas, p } = await abrirInicio(t, {
    rutas: { 'POST /api/auth/check': () => respuestas.shift() ?? new Promise((acabar) => { pendiente.acabar = acabar; }) },
  });
  await pulsarS(p);
  p.aviso.querySelector('[data-net-retry]').click();
  await asentar();
  assert.equal(p.aviso.classList.contains('bad'), true);
  const otra = p.aviso.querySelector('[data-net-retry]');
  otra.click();
  assert.equal(otra.disabled, true);
  assert.equal(otra.textContent, 'Comprobando…');
  otra.click();
  pendiente.acabar({ status: 200, body: { ok: true } });
  await asentar();
  assert.equal(llamadasA(llamadas, 'POST /api/auth/check').length, 3);
  assert.equal(p.escena.classList.contains('open'), true);
  assert.equal(p.escena.classList.contains('warn'), false);
});

test('un clic en el aviso fuera de «Reintentar» no comprueba nada', async (t) => {
  const { llamadas, p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  await pulsarS(p);
  pulsarEn(p.aviso.querySelector('.net-warn-title'));
  await asentar();
  assert.equal(llamadasA(llamadas, 'POST /api/auth/check').length, 1);
  assert.equal(p.escena.classList.contains('warn'), true);
});

test('sin bridge al comprobar, el aviso lo dice', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': sinRed } });
  await pulsarS(p);
  assert.equal(p.aviso.querySelector('.net-warn-title').textContent, 'Sin conexión con SIA.');
});

test('si el bridge falla al comprobar sin decir por qué, el aviso da el motivo de serie', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => ({ status: 500, body: {} }) } });
  await pulsarS(p);
  assert.equal(p.aviso.querySelector('.net-warn-title').textContent, 'Sigue sin haber conexión con la base de la instancia.');
});

test('faltan los certificados: el aviso enlaza su guía', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => ({ status: 503, body: { error: 'Faltan los certificados.', code: 'certs', help: { url: 'https://guia.test/certs' } } }) } });
  await pulsarS(p);
  assert.equal(p.aviso.querySelector('a').getAttribute('href'), 'https://guia.test/certs');
});

for (const [email, clave, mensaje] of VACIOS) {
  test(`enviar con lo obligatorio vacío o en blanco dice qué falta y no pregunta: ${JSON.stringify([email, clave])}`, async (t) => {
    const { llamadas, p } = await abrirInicio(t);
    await pulsarS(p);
    await enviar(p, email, clave);
    assert.equal(p.mensaje.textContent, mensaje);
    assert.equal(p.form.classList.contains('bad'), true);
    assert.deepEqual(llamadasA(llamadas, 'POST /api/auth/login'), []);
  });
}

test('entrar con «Mantener la sesión»: manda el email sin espacios y la contraseña tal cual, guarda el token en el equipo y recuerda el email', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ventana, llamadas, resultado, p } = await abrirInicio(t, { rutas: ENTRA });
  await pulsarS(p);
  const evento = await enviar(p, `  ${ELENA.email} `, ` ${CLAVE} `);
  assert.equal(evento.defaultPrevented, true);
  assert.deepEqual(llamadasA(llamadas, 'POST /api/auth/login').map((llamada) => llamada.cuerpo), [{ email: ELENA.email, password: ` ${CLAVE} `, remember: true }]);
  assert.equal(ventana.localStorage.getItem('sia-auth'), TOKEN);
  assert.equal(ventana.localStorage.getItem('sia-auth-email'), ELENA.email);
  assert.equal(p.form.inert, true);
  assert.equal(p.boton.disabled, false);
  assert.equal(p.el.classList.contains('leaving'), true);
  assert.equal(p.el.classList.contains('welcome'), false);
  t.mock.timers.tick(219);
  assert.equal(resultado.usuario, null);
  t.mock.timers.tick(1);
  await asentar();
  assert.deepEqual(resultado.usuario, ELENA);
  assert.equal(document.querySelector('.lock-gate'), null);
  assert.equal(document.body.classList.contains('locked'), false);
  assert.equal(document.querySelector('.app').inert, false);
});

test('sin «Mantener la sesión» el token va a la ventana; el interruptor cambia al pulsar la fila', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ventana, llamadas, resultado, p } = await abrirInicio(t, { rutas: ENTRA });
  await pulsarS(p);
  p.form.querySelector('.login-remember span').click();
  assert.equal(p.recordar.getAttribute('aria-checked'), 'false');
  p.recordar.click();
  assert.equal(p.recordar.getAttribute('aria-checked'), 'true');
  p.recordar.click();
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(llamadasA(llamadas, 'POST /api/auth/login')[0].cuerpo.remember, false);
  assert.equal(ventana.sessionStorage.getItem('sia-auth'), TOKEN);
  assert.equal(ventana.localStorage.getItem('sia-auth'), null);
  t.mock.timers.tick(220);
  await asentar();
  assert.deepEqual(resultado.usuario, ELENA);
});

test('mientras entra, el botón se apaga y enviar otra vez no repite la petición', async (t) => {
  const pendiente = { acabar: null };
  const { llamadas, p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': () => new Promise((acabar) => { pendiente.acabar = acabar; }) } });
  await pulsarS(p);
  p.mensaje.textContent = 'algo de antes';
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.boton.disabled, true);
  assert.equal(p.mensaje.textContent, '');
  await enviar(p, ELENA.email, CLAVE);
  pendiente.acabar({ status: 401, body: { error: 'Email o contraseña incorrectos.' } });
  await asentar();
  assert.equal(llamadasA(llamadas, 'POST /api/auth/login').length, 1);
  assert.equal(p.boton.disabled, false);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(llamadasA(llamadas, 'POST /api/auth/login').length, 2);
});

test('credenciales que no valen: el motivo del bridge, la contraseña vacía y enfocada, y el formulario se sacude', async (t) => {
  const { ventana, p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': () => ({ status: 401, body: { error: 'Email o contraseña incorrectos.' } }) } });
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.mensaje.textContent, 'Email o contraseña incorrectos.');
  assert.equal(p.clave.value, '');
  assert.equal(document.activeElement, p.clave);
  assert.equal(p.form.classList.contains('bad'), true);
  assert.equal(ventana.localStorage.getItem('sia-auth'), null);
  assert.equal(document.body.classList.contains('locked'), true);
});

test('lo que el bridge no admite (un email de más o mal escrito) se rechaza con su motivo, sin recortarlo', async (t) => {
  const largo = `${'a'.repeat(320)}@sia.test`;
  const { llamadas, p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': () => ({ status: 400, body: { error: 'Escribe un email válido.' } }) } });
  await pulsarS(p);
  await enviar(p, largo, CLAVE);
  assert.equal(llamadasA(llamadas, 'POST /api/auth/login')[0].cuerpo.email, largo);
  assert.equal(p.mensaje.textContent, 'Escribe un email válido.');
});

test('mínimo y máximo: un email de 3 y de 320 caracteres y una contraseña de 1 y de 1024 se mandan tal cual', async (t) => {
  const maximo = `${'a'.repeat(310)}@empresa.c`;
  const { llamadas, p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': () => ({ status: 401, body: { error: 'Email o contraseña incorrectos.' } }) } });
  await pulsarS(p);
  await enviar(p, 'a@b', 'x');
  await enviar(p, maximo, 'y'.repeat(1024));
  assert.deepEqual(llamadasA(llamadas, 'POST /api/auth/login').map(({ cuerpo }) => [cuerpo.email.length, cuerpo.password.length]), [[3, 1], [320, 1024]]);
});

test('si el bridge rechaza sin decir por qué, da el motivo de serie', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': () => ({ status: 500, body: {} }) } });
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.mensaje.textContent, 'No se pudo iniciar sesión.');
});

test('sin bridge al entrar, lo dice', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': sinRed } });
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.mensaje.textContent, 'Sin conexión con SIA.');
  assert.equal(p.boton.disabled, false);
});

test('si al entrar falta la VPN, sale el aviso en lugar del formulario', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/login': () => SIN_VPN } });
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.escena.classList.contains('warn'), true);
  assert.equal(p.clave.value, '');
  assert.equal(p.mensaje.textContent, '');
});

test('con la contraseña que cambiar, entra sin bienvenida', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const cambiar = { ...ELENA, must_change_password: true };
  const { resultado, p } = await abrirInicio(t, { movimiento: 'no-preference', rutas: { 'POST /api/auth/login': () => ({ status: 200, body: { token: TOKEN, user: cambiar } }) } });
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.el.classList.contains('welcome'), false);
  assert.equal(p.el.querySelector('.lock-welcome'), null);
  t.mock.timers.tick(220);
  await asentar();
  assert.deepEqual(resultado.usuario, cambiar);
});

test('al entrar, la bienvenida con el nombre sube la firma y se lee antes de dar paso a la app', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const nombre = '<i>Elena</i>';
  const { resultado, p } = await abrirInicio(t, { movimiento: 'no-preference', rutas: { 'POST /api/auth/login': () => ({ status: 200, body: { token: TOKEN, user: { ...ELENA, name: nombre } } }) } });
  const corp = p.el.querySelector('.lock-corp');
  const animaciones = [];
  const terminadas = [];
  corp.getAnimations = () => [{ finish: () => terminadas.push('entrada') }];
  corp.animate = (pasos, opciones) => animaciones.push(['firma', pasos, opciones]);
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  const saludo = p.el.querySelector('.lock-welcome');
  assert.equal(p.el.classList.contains('welcome'), true);
  assert.equal(saludo.textContent, `Te damos la bienvenida, ${nombre}`);
  assert.equal(saludo.querySelector('b').textContent, nombre);
  assert.equal(saludo.querySelector('i'), null);
  assert.deepEqual(terminadas, ['entrada']);
  assert.deepEqual(animaciones[0][2], { duration: 950, delay: 190, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
  assert.equal(animaciones[0][1][0].transform, 'translate(-50%, 0) scale(1)');
  assert.match(animaciones[0][1][1].transform, /^translate\(-50%, -?\d+px\) scale\(1\.7\)$/);
  assert.equal(p.el.classList.contains('leaving'), false);
  t.mock.timers.tick(2039);
  await asentar();
  assert.equal(p.el.classList.contains('leaving'), false);
  t.mock.timers.tick(1);
  await asentar();
  assert.equal(p.el.classList.contains('leaving'), true);
  t.mock.timers.tick(220);
  await asentar();
  assert.equal(resultado.usuario.name, nombre);
});

test('la firma sube hasta quedar centrada bajo la mitad de la ventana', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ventana, p } = await abrirInicio(t, { movimiento: 'no-preference', rutas: ENTRA });
  const corp = p.el.querySelector('.lock-corp');
  const animaciones = [];
  corp.getBoundingClientRect = () => ({ top: 700, height: 41 });
  corp.animate = (pasos) => animaciones.push(pasos);
  ventana.happyDOM.setInnerHeight?.(800);
  await pulsarS(p);
  await enviar(p, ELENA.email, CLAVE);
  const esperado = Math.round(ventana.innerHeight / 2 - 22 - (700 + 41 / 2));
  assert.equal(animaciones[0][1].transform, `translate(-50%, ${esperado}px) scale(1.7)`);
});

test('el saludo de quien no tiene nombre queda en blanco y entra con su retraso y su fundido', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const sinNombre = { id: 'u2', email: 'x@sia.test' };
  const { p } = await abrirInicio(t, { movimiento: 'no-preference', rutas: { 'POST /api/auth/login': () => ({ status: 200, body: { token: TOKEN, user: sinNombre } }) } });
  const animado = [];
  const prototipo = window.HTMLElement.prototype;
  const original = prototipo.animate;
  prototipo.animate = function animar(pasos, opciones) {
    animado.push([this.className, pasos, opciones]);
    return original.call(this, pasos, opciones);
  };
  t.after(() => { prototipo.animate = original; });
  await pulsarS(p);
  await enviar(p, sinNombre.email, CLAVE);
  assert.equal(p.el.querySelector('.lock-welcome b').textContent, '');
  const [, pasos, opciones] = animado.find(([clase]) => clase === 'lock-welcome');
  assert.deepEqual(pasos, [{ opacity: 0, transform: 'translate(-50%, 8px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'translate(-50%, 0)', filter: 'blur(0)' }]);
  assert.deepEqual(opciones, { duration: 450, delay: 990, easing: 'ease-out', fill: 'both' });
});

test('un clic fuera del formulario vuelve a la S, con la contraseña y el mensaje vacíos', async (t) => {
  const { p } = await abrirInicio(t);
  await pulsarS(p);
  p.clave.value = CLAVE;
  p.mensaje.textContent = 'algo';
  pulsarEn(p.el);
  assert.equal(p.escena.classList.contains('open'), false);
  assert.equal(p.abridor.inert, false);
  assert.equal(p.form.inert, true);
  assert.equal(p.clave.value, '');
  assert.equal(p.mensaje.textContent, '');
  assert.equal(document.activeElement, p.abridor);
});

test('un clic fuera del aviso también vuelve a la S', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  await pulsarS(p);
  pulsarEn(p.el.querySelector('.lock-corp'));
  assert.equal(p.escena.classList.contains('warn'), false);
  assert.equal(p.aviso.inert, true);
});

test('un clic dentro del formulario o del aviso no lo cierra', async (t) => {
  const { p } = await abrirInicio(t);
  await pulsarS(p);
  pulsarEn(p.email);
  assert.equal(p.escena.classList.contains('open'), true);
});

test('empezar a pulsar dentro del formulario y soltar fuera no lo cierra ni borra lo escrito', async (t) => {
  const { p } = await abrirInicio(t);
  await pulsarS(p);
  p.clave.value = CLAVE;
  arrastrar(p.email, p.el);
  assert.equal(p.escena.classList.contains('open'), true);
  assert.equal(p.clave.value, CLAVE);
});

test('empezar a pulsar dentro del aviso y soltar fuera no lo cierra', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  await pulsarS(p);
  arrastrar(p.aviso.querySelector('.net-warn-title'), p.el);
  assert.equal(p.escena.classList.contains('warn'), true);
});

test('con la S cerrada, un clic fuera no hace nada', async (t) => {
  const { p } = await abrirInicio(t);
  p.abridor.blur();
  pulsarEn(p.el);
  assert.notEqual(document.activeElement, p.abridor);
});

test('fuera de desarrollo no hay «Modo Dev»', async (t) => {
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  await pulsarS(p);
  assert.equal(p.el.querySelector('.login-dev-tip'), null);
});

test('en desarrollo, «Modo Dev» se ve solo con el aviso y lleva al formulario sin volver a comprobar', async (t) => {
  const { llamadas, p } = await abrirInicio(t, { dev: true, rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  const consejo = p.el.querySelector('.login-dev-tip');
  assert.equal(consejo.classList.contains('shown'), false);
  assert.equal(consejo.querySelector('[role="tooltip"]').textContent, 'Solo en desarrollo: pasa al inicio de sesión y al resto de SIA aunque falte esto, para seguir trabajando. Lo que dependa de la red del cliente no responderá.');
  await pulsarS(p);
  assert.equal(consejo.classList.contains('shown'), true);
  assert.equal(consejo.inert, false);
  pulsarEn(p.dev);
  assert.equal(p.dev.textContent, 'Modo Dev activo');
  assert.equal(consejo.classList.contains('on'), true);
  assert.equal(consejo.classList.contains('shown'), true);
  assert.equal(consejo.inert, true);
  assert.equal(p.escena.classList.contains('open'), true);
  pulsarEn(p.el);
  assert.equal(p.escena.classList.contains('open'), false);
  assert.equal(consejo.classList.contains('shown'), true);
  await pulsarS(p);
  assert.equal(llamadasA(llamadas, 'POST /api/auth/check').length, 1);
  assert.equal(p.escena.classList.contains('open'), true);
});

test('en desarrollo, el consejo se oculta al cerrar el aviso si no se activó', async (t) => {
  const { p } = await abrirInicio(t, { dev: true, rutas: { 'POST /api/auth/check': () => SIN_VPN } });
  const consejo = p.el.querySelector('.login-dev-tip');
  await pulsarS(p);
  pulsarEn(p.el);
  assert.equal(consejo.classList.contains('shown'), false);
  assert.equal(consejo.inert, true);
});

test('en «Modo Dev», si al entrar falta la VPN, se queda en el formulario con el motivo', async (t) => {
  const { p } = await abrirInicio(t, { dev: true, rutas: { 'POST /api/auth/check': () => SIN_VPN, 'POST /api/auth/login': () => SIN_VPN } });
  await pulsarS(p);
  pulsarEn(p.dev);
  await enviar(p, ELENA.email, CLAVE);
  assert.equal(p.escena.classList.contains('open'), true);
  assert.equal(p.mensaje.textContent, 'No estás conectado a la VPN del cliente.');
});

test('al abrir el formulario, el aviso o volver a la S, el foco no desplaza la página', async (t) => {
  const respuestas = [SIN_VPN];
  const { p } = await abrirInicio(t, { rutas: { 'POST /api/auth/check': () => respuestas.shift() ?? { status: 200, body: { ok: true } } } });
  const focos = espiarFocos(t);
  await pulsarS(p);
  pulsarEn(p.el);
  await pulsarS(p);
  assert.deepEqual(focos, [
    [p.aviso.querySelector('[data-net-retry]'), { preventScroll: true }],
    [p.abridor, { preventScroll: true }],
    [p.email, { preventScroll: true }],
  ]);
});
