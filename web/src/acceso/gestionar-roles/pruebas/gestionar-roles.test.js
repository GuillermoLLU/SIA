import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../compartido/pruebas/ayudantes-dom.js';
import { sinRed } from '../../compartido/pruebas/ayudantes-red.js';
import { elegirRegla, filas, montar, panel, pulsar } from './ayudantes.js';
import { AGENTE, NOMBRE_LARGO, PROPIO } from './constantes.js';

test('la lista: cada rol con su icono, sus vistas en una frase, su regla y cuánta gente lo tiene', async (t) => {
  const { host } = await montar(t);
  assert.equal(host.querySelector('h3').textContent, 'Roles');
  assert.deepEqual(filas(host), [
    'AdministradorChat, Incidencias, Backlog, Métricas, Enlaces rápidos, Laboratorio, Administración y Equipo soporte · gestión Regla básica 1 persona Todas las vistas, fijo',
    'AgenteIncidencias Urgencias 3 personas Editar',
    '<b>Soporte</b>Ninguna vista Regla básica 0 personas Editar',
  ]);
  assert.equal(host.querySelector('.pp-rl b i, .pp-rl b b'), null);
  assert.equal(host.querySelectorAll('[data-del]').length, 1);
  assert.equal(host.querySelectorAll('.pp-rl-gap').length, 1);
  assert.equal(host.querySelector('.pp-rolelist').childNodes.length, 3);
  assert.deepEqual([...host.querySelectorAll('.r-ico svg')].map((icono) => [icono.getAttribute('stroke-width'), icono.children.length > 0]), [['1.7', true], ['1.7', true], ['1.7', true]]);
});

test('sin reglas en la base, la regla de cada rol se lee como la básica', async (t) => {
  const { host } = await montar(t, { rules: [] });
  assert.match(filas(host)[1], /Regla básica/);
});

test('un rol nuevo: panel con el nombre vacío y enfocado, Chat y Enlaces rápidos, la regla básica y «Crear rol»', async (t) => {
  const { host } = await montar(t);
  host.querySelector('[data-new-role]').click();
  const el = panel(host);
  assert.equal(el.classList.contains('in'), true);
  assert.equal(el.querySelector('.pp-rs-body').textContent.trim().startsWith('Prioriza con'), true);
  assert.equal(el.querySelector('[data-rviews]').textContent, 'ChatIncidenciasBacklogMétricasEnlaces rápidosLaboratorioAdministraciónEquipo soporte · gestión');
  assert.equal(el.querySelectorAll('.pp-box.off').length, 6);
  assert.equal([...el.querySelectorAll('.pp-box .b-ico svg')].every((icono) => icono.children.length > 0), true);
  assert.notEqual(el.querySelector('#pp-role-rule'), null);
  assert.deepEqual([...el.querySelectorAll('[data-pick-opt]')].map((opcion) => [opcion.dataset.pickOpt, opcion.textContent]), [['basic', 'Regla básica'], ['u1', 'Urgencias']]);
  assert.equal(el.querySelector('[data-rname]').value, '');
  assert.equal(el.querySelector('[data-rname]').hasAttribute('maxlength'), false);
  assert.equal(document.activeElement, el.querySelector('[data-rname]'));
  assert.deepEqual([...el.querySelectorAll('.pp-box.on')].map((caja) => caja.dataset.v), ['chat', 'links']);
  assert.equal(el.querySelector('input[name="role-rule"]').value, 'basic');
  assert.equal(el.querySelector('[data-role-save]').textContent, 'Crear rol');
  assert.equal(el.querySelector('.pp-drawer-note'), null);
});

test('editar un rol: su nombre, sus vistas, su regla, a cuánta gente se aplica y «Guardar»', async (t) => {
  const { host } = await montar(t);
  await pulsar(host.querySelector(`[data-edit="${AGENTE.id}"]`));
  const el = panel(host);
  assert.equal(el.querySelector('[data-rname]').value, 'Agente');
  assert.deepEqual([...el.querySelectorAll('.pp-box.on')].map((caja) => caja.dataset.v), ['issues']);
  assert.equal(el.querySelector('input[name="role-rule"]').value, 'u1');
  assert.equal(el.querySelector('.pp-drawer-note').textContent, 'Se aplica a las 3 personas que lo tienen.');
  assert.equal(el.querySelector('[data-role-save]').textContent, 'Guardar');
});

test('a la persona que lo tiene, en singular; sin nadie, sin nota; sin reglas, el selector apagado', async (t) => {
  const { host } = await montar(t, { roles: [{ ...AGENTE, people: 1 }, PROPIO], rules: [] });
  await pulsar(host.querySelector(`[data-edit="${AGENTE.id}"]`));
  assert.equal(panel(host).querySelector('.pp-drawer-note').textContent, 'Se aplica a la persona que lo tiene.');
  assert.equal(panel(host).querySelector('[data-pick] button').disabled, true);
  await pulsar(host.querySelector(`[data-edit="${PROPIO.id}"]`));
  assert.equal(panel(host).querySelector('.pp-drawer-note'), null);
  assert.equal(panel(host).querySelector('input[name="role-rule"]').value, '');
  assert.equal(panel(host).querySelector('[data-pick-label]').textContent, 'Regla básica');
  assert.equal(host.querySelectorAll('.pp-drawer').length, 1);
});

test('un rol con una regla que ya no existe se edita con la básica, la marcada como de serie esté donde esté', async (t) => {
  const { host } = await montar(t, { rules: [{ id: 'u1', label: 'Urgencias', builtin: false }, { id: 'basic', label: 'Regla básica', builtin: true }] });
  await pulsar(host.querySelector(`[data-edit="${PROPIO.id}"]`));
  assert.equal(panel(host).querySelector('input[name="role-rule"]').value, 'basic');
});

test('pulsar una caja enciende o apaga esa vista; pulsar entre cajas no cambia nada', async (t) => {
  const { host, llamadas } = await montar(t, { rutas: { 'POST /api/users/roles': () => ({ status: 200, body: { id: 'nuevo' } }) } });
  await pulsar(host.querySelector('[data-new-role]'));
  await pulsar(panel(host).querySelector('[data-v="lab"] .b-name'));
  await pulsar(panel(host).querySelector('[data-v="chat"]'));
  await pulsar(panel(host).querySelector('[data-rviews]'));
  assert.deepEqual([...panel(host).querySelectorAll('.pp-box.on')].map((caja) => caja.dataset.v), ['links', 'lab']);
  assert.equal(panel(host).querySelector('[data-v="lab"]').getAttribute('aria-pressed'), 'true');
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.deepEqual(llamadas[0].cuerpo.views, ['links', 'lab']);
});

test('crear: manda el nombre sin espacios alrededor, las vistas y la regla elegida; avisa, recarga y vuelve a la lista', async (t) => {
  const { host, llamadas, avisos, estado, ventana } = await montar(t, { rutas: { 'POST /api/users/roles': () => ({ status: 200, body: { id: 'nuevo' } }) } });
  const abiertas = t.mock.method(ventana, 'open', () => null);
  await pulsar(host.querySelector('[data-new-role]'));
  panel(host).querySelector('[data-rname]').value = '  Soporte  ';
  elegirRegla(host, 'u1');
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.deepEqual(llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), [['POST /api/users/roles', { name: 'Soporte', views: ['chat', 'links'], rule: 'u1' }]]);
  assert.deepEqual(avisos, ['Rol creado']);
  assert.equal(estado.recargas, 1);
  assert.equal(panel(host), null);
  assert.equal(abiertas.mock.callCount(), 0);
});

test('guardar un rol: PUT con su id; con la regla vaciada va sin regla; el aviso del bridge, si lo hay', async (t) => {
  const { host, llamadas, avisos } = await montar(t, { rutas: { 'PUT /api/users/roles/r-agente': () => ({ status: 200, body: { ok: true, warning: 'Hecho, pero sin su clave de poder en la base: x' } }) } });
  await pulsar(host.querySelector(`[data-edit="${AGENTE.id}"]`));
  elegirRegla(host, '');
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.deepEqual(llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), [['PUT /api/users/roles/r-agente', { name: 'Agente', views: ['issues'], rule: null }]]);
  assert.deepEqual(avisos, ['Hecho, pero sin su clave de poder en la base: x']);
});

test('guardar sin aviso dice «Rol guardado»', async (t) => {
  const { host, avisos } = await montar(t, { rutas: { 'PUT /api/users/roles/r-agente': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(host.querySelector(`[data-edit="${AGENTE.id}"]`));
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.deepEqual(avisos, ['Rol guardado']);
});

test('un nombre de más se escribe entero y el bridge lo rechaza con su motivo en el panel, que sigue abierto', async (t) => {
  const { host, llamadas, estado } = await montar(t, { rutas: { 'POST /api/users/roles': () => ({ status: 400, body: { error: 'Ponle al rol un nombre de 1 a 40 caracteres.' } }) } });
  await pulsar(host.querySelector('[data-new-role]'));
  panel(host).querySelector('[data-rname]').value = NOMBRE_LARGO;
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.equal(llamadas[0].cuerpo.name, NOMBRE_LARGO);
  assert.equal(panel(host).querySelector('[data-msg]').textContent, 'Ponle al rol un nombre de 1 a 40 caracteres.');
  assert.equal(panel(host).querySelector('[data-rname]').value, NOMBRE_LARGO);
  assert.equal(panel(host).querySelector('[data-role-save]').disabled, false);
  assert.equal(estado.recargas, 0);
});

for (const [escrito, mandado] of [['A', 'A'], ['x'.repeat(40), 'x'.repeat(40)], ['😀'.repeat(40), '😀'.repeat(40)], ['   ', '']]) {
  test(`el nombre «${escrito}» se manda como «${mandado}»: la web no lo corta ni lo juzga, eso es del bridge`, async (t) => {
    const { host, llamadas } = await montar(t, { rutas: { 'POST /api/users/roles': () => ({ status: 200, body: { id: 'nuevo' } }) } });
    await pulsar(host.querySelector('[data-new-role]'));
    panel(host).querySelector('[data-rname]').value = escrito;
    await pulsar(panel(host).querySelector('[data-role-save]'));
    assert.equal(llamadas[0].cuerpo.name, mandado);
  });
}

test('mientras guarda, el botón se apaga', async (t) => {
  const pendiente = { acabar: null };
  const { host } = await montar(t, { rutas: { 'POST /api/users/roles': () => new Promise((acabar) => { pendiente.acabar = acabar; }) } });
  await pulsar(host.querySelector('[data-new-role]'));
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.equal(panel(host).querySelector('[data-role-save]').disabled, true);
  pendiente.acabar({ status: 200, body: { id: 'x' } });
  await asentar();
});

test('sin bridge al guardar, lo dice en el panel', async (t) => {
  const { host } = await montar(t, { rutas: { 'POST /api/users/roles': sinRed } });
  await pulsar(host.querySelector('[data-new-role]'));
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.equal(panel(host).querySelector('[data-msg]').textContent, 'Failed to fetch');
});

test('la X y «Cancelar» cierran el panel; cerrar sin panel no hace nada', async (t) => {
  const { host, vista } = await montar(t);
  for (const selector of ['.pp-x', '.pp-rs-foot [data-role-cancel]']) {
    await pulsar(host.querySelector('[data-new-role]'));
    await pulsar(panel(host).querySelector(selector));
    assert.equal(panel(host), null);
  }
  vista.close();
  assert.equal(panel(host), null);
});

test('con movimiento, el panel entra al siguiente fotograma y, al cerrar, se recoge y se quita al acabar o a los 400 ms', async (t) => {
  const { host, ventana } = await montar(t, { movimiento: 'no-preference' });
  host.querySelector('[data-new-role]').click();
  const el = panel(host);
  assert.equal(el.classList.contains('in'), false);
  await new Promise((listo) => ventana.requestAnimationFrame(() => ventana.requestAnimationFrame(listo)));
  await asentar();
  assert.equal(el.classList.contains('in'), true);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await pulsar(el.querySelector('.pp-x'));
  assert.deepEqual([el.classList.contains('in'), el.classList.contains('out'), el.isConnected], [false, true, true]);
  t.mock.timers.tick(399);
  assert.equal(el.isConnected, true);
  t.mock.timers.tick(1);
  assert.equal(el.isConnected, false);
});

test('con movimiento, el panel se quita al acabar su transición', async (t) => {
  const { host, ventana } = await montar(t, { movimiento: 'no-preference' });
  await pulsar(host.querySelector('[data-new-role]'));
  await new Promise((listo) => ventana.requestAnimationFrame(() => ventana.requestAnimationFrame(listo)));
  const el = panel(host);
  await pulsar(el.querySelector('.pp-x'));
  el.dispatchEvent(new window.Event('transitionend'));
  assert.equal(el.isConnected, false);
});

test('con movimiento, un panel que aún no ha entrado se quita en el acto', async (t) => {
  const { host, vista } = await montar(t, { movimiento: 'no-preference' });
  await pulsar(host.querySelector('[data-new-role]'));
  const el = panel(host);
  el.classList.remove('in');
  vista.close();
  assert.equal(el.isConnected, false);
});

for (const [gente, texto] of [[0, 'Nadie lo tiene.'], [1, 'La persona que lo tiene se queda con sus vistas y su regla, como personalizadas.'], [4, 'Las 4 personas que lo tienen se quedan con sus vistas y su regla, como personalizadas.']]) {
  test(`borrar pregunta en su fila: ${gente} personas; «Cancelar» lo deja como estaba`, async (t) => {
    const { host } = await montar(t, { roles: [{ ...PROPIO, people: gente }] });
    await pulsar(host.querySelector('[data-del]'));
    assert.equal(host.querySelector('.pp-rl-ask').textContent, texto);
    await pulsar(host.querySelector('[data-del-no]'));
    assert.equal(host.querySelector('.pp-rl-ask'), null);
  });
}

test('borrar: DELETE con su id, avisa, recarga y repinta sin la pregunta', async (t) => {
  const { host, llamadas, avisos, estado } = await montar(t, { rutas: { 'DELETE /api/users/roles/r-propio': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(host.querySelector('[data-del]'));
  estado.roles = estado.roles.filter((rol) => rol.id !== PROPIO.id);
  await pulsar(host.querySelector('[data-del-yes]'));
  assert.deepEqual(llamadas.map(({ clave }) => clave), ['DELETE /api/users/roles/r-propio']);
  assert.deepEqual(avisos, ['Rol borrado']);
  assert.equal(estado.recargas, 1);
  assert.equal(filas(host).length, 2);
});

test('si el bridge no lo borra, su motivo en un aviso y la pregunta sigue, con «Borrar rol» de nuevo pulsable', async (t) => {
  const { host, avisos } = await montar(t, { rutas: { 'DELETE /api/users/roles/r-propio': () => ({ status: 403, body: { error: 'Administrador y Agente no se borran.' } }) } });
  await pulsar(host.querySelector('[data-del]'));
  await pulsar(host.querySelector('[data-del-yes]'));
  assert.deepEqual(avisos, ['Administrador y Agente no se borran.']);
  assert.notEqual(host.querySelector('.pp-rl-ask'), null);
  assert.equal(host.querySelector('[data-del-yes]').disabled, false);
});

test('pulsar dos veces seguidas «Borrar rol» lo borra una sola vez: mientras borra, el botón se apaga', async (t) => {
  const pendiente = { acabar: null };
  const { host, llamadas, avisos } = await montar(t, { rutas: { 'DELETE /api/users/roles/r-propio': () => new Promise((acabar) => { pendiente.acabar = acabar; }) } });
  await pulsar(host.querySelector('[data-del]'));
  const boton = host.querySelector('[data-del-yes]');
  boton.click();
  boton.click();
  await asentar();
  assert.equal(boton.disabled, true);
  pendiente.acabar({ status: 200, body: { ok: true } });
  await asentar();
  assert.equal(llamadas.length, 1);
  assert.deepEqual(avisos, ['Rol borrado']);
});

test('repintar pinta lo que haya y deja la pregunta de borrar; abrir de nuevo la quita; un clic en la cabecera no hace nada', async (t) => {
  const { host, vista, estado } = await montar(t);
  await pulsar(host.querySelector('[data-del]'));
  estado.roles = [...estado.roles, { ...PROPIO, id: 'r-otro', name: 'Otro' }];
  vista.paint();
  assert.equal(filas(host).length, 4);
  assert.notEqual(host.querySelector('.pp-rl-ask'), null);
  vista.open();
  assert.equal(host.querySelector('.pp-rl-ask'), null);
  await pulsar(host.querySelector('h3'));
  assert.equal(panel(host), null);
});

test('escribir en el nombre no cambia la regla elegida', async (t) => {
  const { host, llamadas } = await montar(t, { rutas: { 'PUT /api/users/roles/r-agente': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(host.querySelector(`[data-edit="${AGENTE.id}"]`));
  panel(host).querySelector('[data-rname]').dispatchEvent(new window.Event('input', { bubbles: true }));
  await pulsar(panel(host).querySelector('[data-role-save]'));
  assert.equal(llamadas[0].cuerpo.rule, 'u1');
});
