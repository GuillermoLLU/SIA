import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirAlta, conPortapapeles, elegir, encendidas, escribirEn, filas, llamadasA, primeroYDespues, pulsar, rellenar, respuestaDelBridge, textoDe } from './ayudantes.js';
import { SIN_APELLIDO } from '../constantes.js';
import { CLAVES_DEL_ALTA, CON_LA_NUEVA, ENTRADAS_DEL_ALTA, NUEVA, YO } from './constantes.js';

test('el alta: la ficha vacía con el nombre enfocado, el rol Agente con sus vistas y su regla, una contraseña inicial y «Dar de alta»', async (t) => {
  const { raiz, ficha, pantallas } = await abrirAlta(t);
  assert.deepEqual([ficha().hidden, raiz.classList.contains('open'), pantallas.at(-1).parent], [false, true, 'Equipo']);
  assert.equal(document.activeElement, ficha().querySelector('[data-new="name"]'));
  assert.deepEqual([ficha().querySelector('[data-new-av]').textContent, ficha().querySelector('[data-new="name"]').value, ficha().querySelector('[data-new="email"]').value, ficha().querySelector('[data-new="email"]').type, ficha().querySelector('[data-pick]:has(input[name="new-role"]) [data-pick-btn]') !== null], ['?', '', '', 'email', true]);
  assert.deepEqual([ficha().querySelector('input[name="new-role"]').value, ficha().querySelector('input[name="new-rule"]').value, encendidas(ficha(), 'data-new-view')], ['r-agente', 'regla-u', ['chat', 'issues']]);
  assert.deepEqual([ficha().querySelector('[data-new="pw"]').value, ficha().querySelector('[data-marca="contrasena-inicial"] [data-marca="titulo-de-la-clave"]').textContent], ['AAAAA-AAAAA', 'Contraseña inicial']);
  assert.deepEqual([...ficha().querySelectorAll('[data-new-g]')].map((caja) => caja.getAttribute('aria-pressed')), ['false', 'false']);
  assert.equal(textoDe(ficha().querySelector('[data-marca="pie-del-alta"]')), `${SIN_APELLIDO}CancelarDar de alta`);
  assert.equal(ficha().querySelector('[data-marca="pie-del-alta"]').className, 'pp-save dirty');
});

test('sin roles cargados, el alta parte personalizada con Chat y Enlaces rápidos', async (t) => {
  const { ficha } = await abrirAlta(t, { rutas: { 'GET /api/users/roles': () => ({ status: 200, body: { roles: [] } }) } });
  assert.deepEqual([ficha().querySelector('input[name="new-role"]').value, encendidas(ficha(), 'data-new-view'), ficha().querySelector('input[name="new-rule"]').value], ['', ['chat', 'links'], 'regla-b']);
});

test('escribir el nombre cambia la inicial; las vistas, los proyectos, el rol y la regla se eligen; «Cancelar» vuelve a la lista', async (t) => {
  const { raiz, ficha, pantallas } = await abrirAlta(t);
  escribirEn(ficha().querySelector('[data-new="name"]'), 'Pepé 😀');
  escribirEn(ficha().querySelector('[data-new="email"]'), 'pepe@sia.test');
  assert.equal(ficha().querySelector('[data-new-av]').textContent, 'P😀');
  await pulsar(ficha().querySelector('[data-new-view="lab"] .b-ico'));
  assert.deepEqual([ficha().querySelector('input[name="new-role"]').value, ficha().querySelector('[data-pick]:has(input[name="new-role"]) [data-pick-label]').textContent, encendidas(ficha(), 'data-new-view')], ['', 'Personalizado', ['chat', 'issues', 'lab']]);
  assert.deepEqual([ficha().querySelector('[data-new="name"]').value, ficha().querySelector('[data-new="email"]').value], ['PEPÉ 😀', 'pepe@sia.test']);
  assert.notEqual(document.activeElement, ficha().querySelector('[data-new="name"]'));
  await pulsar(ficha().querySelector('[data-new-g="g2"] span'));
  await pulsar(ficha().querySelector('[data-new-g="g1"]'));
  await pulsar(ficha().querySelector('[data-new-g="g2"]'));
  assert.deepEqual(encendidas(ficha(), 'data-new-g'), ['g1']);
  await elegir(raiz, 'new-role', 'r-admin');
  assert.deepEqual([ficha().querySelector('input[name="new-role"]').value, encendidas(ficha(), 'data-new-view').length], ['r-admin', 8]);
  await elegir(raiz, 'new-rule', 'regla-u');
  assert.deepEqual([ficha().querySelector('input[name="new-role"]').value, ficha().querySelector('input[name="new-rule"]').value], ['', 'regla-u']);
  await pulsar(ficha().querySelector('[data-new-cancel]'));
  assert.deepEqual([ficha().hidden, pantallas.at(-1), raiz.classList.contains('open')], [true, null, false]);
});

test('dar de alta con rol: manda los datos sin espacios alrededor, avisa y abre su ficha con sus datos de acceso para copiar; con doble clic, una vez', async (t) => {
  conPortapapeles(t, async () => {});
  const { raiz, vista, ficha, llamadas, avisos, pantallas } = await abrirAlta(t, { rutas: {
    'POST /api/users': () => ({ status: 200, body: { user: NUEVA } }),
    'GET /api/users': () => ({ status: 200, body: { users: [YO, { ...YO, id: NUEVA.id, email: NUEVA.email, name: NUEVA.name, role_id: 'r-agente', views: ['chat', 'issues'] }] } }),
  } });
  rellenar(ficha(), '  Pepé 😀 ', ' pepe@sia.test ');
  await pulsar(ficha().querySelector('[data-new-g="g1"]'));
  ficha().querySelector('[data-new-ok]').click();
  ficha().querySelector('[data-new-ok]').click();
  await asentar();
  assert.deepEqual(llamadasA(llamadas, 'POST /api/users').map(({ cuerpo }) => cuerpo), [{ email: 'pepe@sia.test', name: 'PEPÉ 😀', role: 'r-agente', password: 'AAAAA-AAAAA', projects: ['g1'] }]);
  assert.equal(llamadasA(llamadas, 'PUT /api/users/u-nueva').length, 0);
  assert.deepEqual(avisos, ['PEPÉ 😀 ya puede entrar']);
  assert.deepEqual([ficha().querySelector('[data-marca="nombre-de-la-ficha"]').textContent, ficha().querySelector('[data-copy="email"]').value, ficha().querySelector('[data-copy="pw"]').value, ficha().querySelector('[data-copy="pw"]').readOnly], ['PEPÉ 😀', 'pepe@sia.test', 'AAAAA-AAAAA', true]);
  assert.deepEqual([ficha().querySelector('[data-marca="datos-de-acceso"]').title, textoDe(ficha().querySelector('[data-marca="datos-de-acceso"]')), ficha().querySelector('[data-marca="aviso-de-los-datos-de-acceso"]')], ['Pásaselos por un canal seguro', 'Datos de acceso Copiar Copiar Copiar los dos', null]);
  const copiado = [];
  conPortapapeles(t, async (texto) => copiado.push(texto));
  await pulsar(ficha().querySelector('[data-copy-of="email"]'));
  await pulsar(ficha().querySelector('[data-copy-of="pw"]'));
  await pulsar(ficha().querySelector('[data-copy-both]'));
  assert.deepEqual(copiado, ['pepe@sia.test', 'AAAAA-AAAAA', 'Email: pepe@sia.test\nContraseña: AAAAA-AAAAA']);
  await pulsar(raiz.querySelector('[data-marca="datos-de-acceso"]'));
  assert.equal(copiado.length, 3);
  vista.reset();
  await pulsar(raiz.querySelector(`[data-marca="fila-de-persona"][data-id="${NUEVA.id}"]`));
  assert.equal(ficha().querySelector('[data-copy-both]'), null);
  assert.notEqual(pantallas.at(-1), null);
  await pulsar(raiz.querySelector('[data-act="new"]'));
  await pulsar(raiz.querySelector('[data-new-cancel]'));
  assert.equal(raiz.querySelector('[data-person-screen]').hidden, true);
});

test('dar de alta personalizada: después le pone sus vistas y su regla; el aviso de eso va antes que el del alta', async (t) => {
  const respuestas = [{ status: 200, body: { ok: true, warning: 'Hecho, pero sin su clave.' } }, { status: 200, body: { ok: true } }];
  const { raiz, ficha, llamadas } = await abrirAlta(t, { rutas: {
    'POST /api/users': () => ({ status: 200, body: { user: NUEVA, warning: 'Creada, pero sin proyectos.' } }),
    'PUT /api/users/u-nueva': () => respuestas.shift(),
    'GET /api/users': () => ({ status: 200, body: { users: [YO, { ...YO, id: NUEVA.id, email: NUEVA.email, name: NUEVA.name, role_id: null }] } }),
  } });
  rellenar(ficha(), 'Pepé', 'pepe@sia.test');
  await pulsar(ficha().querySelector('[data-new-view="lab"]'));
  await pulsar(ficha().querySelector('[data-new-ok]'));
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/users/u-nueva').map(({ cuerpo }) => cuerpo), [{ views: ['chat', 'issues', 'lab'], rule: 'regla-u' }]);
  assert.equal(ficha().querySelector('[data-marca="aviso-de-los-datos-de-acceso"]').textContent, 'Hecho, pero sin su clave.');
  await pulsar(raiz.querySelector('[data-act="new"]'));
  rellenar(ficha(), 'Pepé', 'pepe@sia.test');
  await pulsar(ficha().querySelector('[data-new-view="lab"]'));
  await pulsar(ficha().querySelector('[data-new-ok]'));
  assert.equal(ficha().querySelector('[data-marca="aviso-de-los-datos-de-acceso"]').textContent, 'Creada, pero sin proyectos.');
});

test('si el bridge no da de alta, su motivo sale en la ficha y «Dar de alta» se puede volver a pulsar; la contraseña se puede cambiar y copiar', async (t) => {
  const copiado = [];
  conPortapapeles(t, async (texto) => copiado.push(texto));
  const { ficha, llamadas } = await abrirAlta(t, { rutas: { 'POST /api/users': () => ({ status: 409, body: { error: 'Ya hay un usuario con ese email.' } }) } });
  rellenar(ficha(), 'Ana', 'ana@sia.test');
  crypto.getRandomValues.mock.mockImplementation((lista) => lista.map(() => 1));
  await pulsar(ficha().querySelector('[data-pw-regen]'));
  assert.equal(ficha().querySelector('[data-new="pw"]').value, 'BBBBB-BBBBB');
  await pulsar(ficha().querySelector('[data-pw-copy]'));
  assert.deepEqual(copiado, ['BBBBB-BBBBB']);
  await pulsar(ficha().querySelector('[data-new-ok]'));
  escribirEn(ficha().querySelector('[data-new="pw"]'), 'mi-clave-1');
  await pulsar(ficha().querySelector('[data-new-ok]'));
  assert.deepEqual([ficha().querySelector('[data-new-msg]').textContent, ficha().querySelector('[data-new-ok]').disabled, llamadasA(llamadas, 'POST /api/users').map(({ cuerpo }) => cuerpo.password)], ['Ya hay un usuario con ese email.', false, ['BBBBB-BBBBB', 'mi-clave-1']]);
});

test('recargar con el alta abierta la repinta con lo escrito', async (t) => {
  const { vista, ficha } = await abrirAlta(t);
  rellenar(ficha(), 'Ana', 'ana@sia.test');
  await vista.refresh();
  assert.deepEqual([ficha().querySelector('[data-new="name"]').value, ficha().querySelector('[data-new="email"]').value, ficha().querySelector('[data-new-av]').textContent], ['ANA', 'ana@sia.test', 'A']);
});

test('volver desde el alta la descarta y enseña la lista; un clic en lo que no es un botón no hace nada', async (t) => {
  const { ficha, pantallas, llamadas } = await abrirAlta(t);
  rellenar(ficha(), 'Ana', 'ana@sia.test');
  await pulsar(ficha().querySelector('[data-marca="identidad-del-alta"]'));
  assert.deepEqual([ficha().querySelector('[data-new="name"]').value, llamadas.filter(({ clave }) => !clave.startsWith('GET')).length], ['ANA', 0]);
  pantallas.at(-1).back();
  assert.deepEqual([ficha().hidden, pantallas.at(-1)], [true, null]);
});

test('sin reglas cargadas, el alta dice «Regla básica» y no deja elegirla', async (t) => {
  const { ficha } = await abrirAlta(t, { rutas: { 'GET /api/users/rules': () => ({ status: 200, body: { rules: [] } }) } });
  assert.deepEqual([ficha().querySelector('input[name="new-rule"]').value, ficha().querySelector('[data-pick]:has(input[name="new-rule"]) [data-pick-btn]').disabled, ficha().querySelector('[data-pick]:has(input[name="new-rule"]) [data-pick-label]').textContent], ['', true, 'Regla básica']);
});

test('sin roles ni reglas cargados, el alta personalizada pone después solo sus vistas', async (t) => {
  const { ficha, llamadas } = await abrirAlta(t, { rutas: {
    'GET /api/users/roles': () => ({ status: 200, body: { roles: [] } }),
    'GET /api/users/rules': () => ({ status: 200, body: { rules: [] } }),
    'POST /api/users': () => ({ status: 200, body: { user: NUEVA } }),
    'PUT /api/users/u-nueva': () => ({ status: 200, body: { ok: true } }),
  } });
  rellenar(ficha(), 'Pepé', 'pepe@sia.test');
  await pulsar(ficha().querySelector('[data-new-ok]'));
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/users/u-nueva').map(({ cuerpo }) => cuerpo), [{ views: ['chat', 'links'] }]);
});

test('recargar con el alta abierta la repinta con los roles nuevos', async (t) => {
  const datos = { roles: [] };
  const { vista, ficha } = await abrirAlta(t, { rutas: { 'GET /api/users/roles': () => ({ status: 200, body: { roles: datos.roles } }) } });
  datos.roles = [{ id: 'r-nuevo', name: 'Nuevo', views: ['chat'], rule_id: null, builtin: null }];
  await vista.refresh();
  assert.deepEqual([...ficha().querySelectorAll('[data-pick]:has(input[name="new-role"]) [data-pick-opt]')].map((opcion) => opcion.textContent), ['Nuevo']);
});

for (const [nombre, email, enviado, error] of ENTRADAS_DEL_ALTA) {
  test(`el alta manda el nombre «${nombre.slice(0, 12)}» (${nombre.length}) y el email «${email.slice(0, 12)}» (${email.length}) sin cortar y, si el bridge los rechaza, dice su motivo`, async (t) => {
    const { ficha, llamadas, avisos } = await abrirAlta(t, { rutas: { ...CON_LA_NUEVA, 'POST /api/users': respuestaDelBridge(error, { user: NUEVA }) } });
    rellenar(ficha(), nombre, email);
    await pulsar(ficha().querySelector('[data-new-ok]'));
    const { name, email: suEmail } = llamadasA(llamadas, 'POST /api/users')[0].cuerpo;
    assert.deepEqual({ name, email: suEmail }, enviado);
    assert.deepEqual(error ? [ficha().querySelector('[data-new-msg]').textContent, ficha().querySelector('[data-new-ok]').disabled, avisos] : [avisos.length], error ? [error, false, []] : [1]);
  });
}

for (const [clave, error] of CLAVES_DEL_ALTA) {
  test(`la contraseña inicial «${clave.slice(0, 8)}» (${clave.length}) se manda tal cual y, si el bridge la rechaza, dice su motivo`, async (t) => {
    const { ficha, llamadas } = await abrirAlta(t, { rutas: { ...CON_LA_NUEVA, 'POST /api/users': respuestaDelBridge(error, { user: NUEVA }) } });
    rellenar(ficha(), 'Ana', 'ana@sia.test');
    escribirEn(ficha().querySelector('[data-new="pw"]'), clave);
    await pulsar(ficha().querySelector('[data-new-ok]'));
    assert.equal(llamadasA(llamadas, 'POST /api/users')[0].cuerpo.password, clave);
    assert.equal(ficha().querySelector('[data-new-msg]')?.textContent ?? null, error);
  });
}

for (const despues of [{ status: 200, body: { users: [YO] } }, { status: 503, body: { error: 'Sin conexión.' } }]) {
  test(`si al recargar no está la persona recién dada de alta (${despues.status}), su ficha se abre igual con lo que se sabe y sus datos de acceso`, async (t) => {
    const { ficha, avisos } = await abrirAlta(t, { rutas: { 'POST /api/users': () => ({ status: 200, body: { user: NUEVA } }), 'GET /api/users': primeroYDespues({ status: 200, body: { users: [YO] } }, despues) } });
    rellenar(ficha(), 'Pepé 😀', 'pepe@sia.test');
    await pulsar(ficha().querySelector('[data-new-ok]'));
    assert.deepEqual([ficha().querySelector('[data-marca="nombre-de-la-ficha"]').textContent, ficha().querySelector('[data-copy="pw"]').value, ficha().querySelector('input[name="role"]').value, textoDe(ficha().querySelector('[data-marca="acceso-de-la-ficha"]')), avisos, ficha().querySelector('[data-new-msg]')], ['PEPÉ 😀', 'AAAAA-AAAAA', 'r-agente', 'Puede entrar', ['PEPÉ 😀 ya puede entrar'], null]);
  });
}

test('si la recarga ya trae a la persona recién dada de alta, sale una sola vez en la lista', async (t) => {
  const { raiz, vista, ficha } = await abrirAlta(t, { rutas: { ...CON_LA_NUEVA, 'POST /api/users': () => ({ status: 200, body: { user: NUEVA } }) } });
  rellenar(ficha(), 'Pepé 😀', 'pepe@sia.test');
  await pulsar(ficha().querySelector('[data-new-ok]'));
  vista.reset();
  escribirEn(raiz.querySelector('[data-q]'), '');
  assert.deepEqual(filas(raiz).map((fila) => fila.slice(0, 3)), ['G G', 'P😀']);
});
