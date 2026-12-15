import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { dejarReposar, pieza as enDialogo, relojDePrueba } from '../../../ui/pruebas/ayudantes-dialogo.js';
import { abrirFichaDe, conPortapapeles, elegir, encendidas, escribirEn, llamadasA, pulsar, respuestaDelBridge, textoDe, textosSueltos } from './ayudantes.js';
import { ANA, CLAVES_NUEVAS, LUIS, YO } from './constantes.js';

test('la ficha de otra persona: quién es, su rol, su regla, su acceso, sus vistas y sus proyectos, con «Guardar» apagado', async (t) => {
  const { raiz, ficha, pantallas } = await abrirFichaDe(t, LUIS.id);
  assert.deepEqual([ficha().hidden, raiz.querySelector('[data-list]').hidden, raiz.classList.contains('open'), pantallas.at(-1).parent], [false, false, true, 'Equipo']);
  assert.equal(textoDe(ficha().querySelector('[data-marca="identidad-de-la-ficha"]')), 'L< Luis <b>B</b> luis@sia.test Último acceso nunca');
  assert.equal(ficha().querySelector('[data-marca="avatar-de-la-ficha"]').className, 'pp-av off');
  assert.deepEqual([...ficha().querySelectorAll('[data-marca="etiqueta-de-propiedad"]')].map((dt) => dt.textContent), ['Rol', 'Prioridad', 'Acceso']);
  assert.deepEqual([ficha().querySelector('input[name="role"]').value, ficha().querySelector('[data-pick]:has(input[name="role"]) [data-pick-label]').textContent, ficha().querySelector('input[name="rule"]').value], ['', 'Personalizado', 'regla-u']);
  assert.deepEqual([...ficha().querySelector('input[name="role"]').closest('[data-pick]').querySelectorAll('[data-pick-opt]')].map((opcion) => opcion.textContent), ['Administrador', 'Agente']);
  assert.deepEqual([...ficha().querySelector('input[name="rule"]').closest('[data-pick]').querySelectorAll('[data-pick-opt]')].map((opcion) => [opcion.dataset.pickOpt, opcion.textContent]), [['regla-b', 'Regla básica'], ['regla-u', 'Urgencias']]);
  const interruptor = ficha().querySelector('[data-access]');
  assert.deepEqual([textoDe(ficha().querySelector('[data-marca="acceso-de-la-ficha"]')), interruptor.getAttribute('aria-checked'), interruptor.getAttribute('aria-label'), interruptor.disabled], ['Sin acceso', 'false', 'Reactivar acceso', false]);
  assert.deepEqual(encendidas(ficha(), 'data-view'), ['chat', 'metrics']);
  assert.deepEqual(encendidas(ficha(), 'data-g'), ['g1']);
  assert.equal(textoDe(ficha().querySelector('[data-marca="perfil-de-la-ficha"]')), 'L< Luis <b>B</b> luis@sia.test Último acceso nunca Rol Personalizado AdministradorAgente Prioridad Urgencias Regla básicaUrgencias AccesoSin acceso Contraseña nueva Borrar persona');
  assert.equal(textoDe(ficha().querySelector('[data-marca="permisos-de-la-ficha"]')), 'VistasChatIncidenciasBacklogMétricasEnlaces rápidosLaboratorioAdministraciónEquipo soporte · gestión ConocimientoProyecto 1Proyecto <2> DescartarGuardar cambios');
  assert.deepEqual([interruptor.getAttributeNames(), ficha().querySelector('[data-view]').getAttributeNames(), ficha().querySelector('[data-g]').getAttributeNames()], [['type', 'class', 'role', 'aria-checked', 'data-access', 'aria-label'], ['type', 'class', 'data-view', 'aria-pressed'], ['type', 'class', 'data-g', 'aria-pressed', 'title']]);
  assert.deepEqual([...ficha().querySelectorAll('[data-view]')].map((caja) => caja.className), ['pp-box on', 'pp-box off', 'pp-box off', 'pp-box on', 'pp-box off', 'pp-box off', 'pp-box off', 'pp-box off']);
  assert.equal([...ficha().querySelectorAll('[data-view] svg, [data-g] svg')].every((icono) => icono.children.length > 0), true);
  assert.deepEqual([ficha().querySelector('[data-g]').firstElementChild.getAttribute('stroke-width'), ficha().querySelector('[data-marca="vistas"]').childNodes.length, ficha().querySelector('[data-marca="proyectos"]').childNodes.length, ficha().querySelector('[data-pick]:has(input[name="rule"]) [data-pick-btn]').disabled], ['1.6', 8, 2, false]);
  assert.deepEqual([...ficha().querySelectorAll('[data-g]')].map((caja) => [caja.className, caja.title, textoDe(caja)]), [['pp-kb on', 'Lo ve · quitar', 'Proyecto 1'], ['pp-kb', 'No lo ve · dar', 'Proyecto <2>']]);
  assert.equal(ficha().querySelectorAll('[data-g] svg').length, 2);
  assert.deepEqual([ficha().querySelector('[data-save]').disabled, ficha().querySelector('[data-discard]').disabled, ficha().querySelector('[data-marca="pie-de-la-ficha"]').className], [true, true, 'pp-save']);
  assert.deepEqual([...ficha().querySelectorAll('[data-marca="acciones-de-la-ficha"] [data-new-pw], [data-marca="acciones-de-la-ficha"] [data-foot]')].map((boton) => [boton.className, boton.textContent]), [['pp-act', 'Contraseña nueva'], ['pp-act danger', 'Borrar persona']]);
  assert.deepEqual([ficha().querySelector('[data-edit-pw]'), ficha().querySelector('[data-marca="confirmar-el-borrado"]'), ficha().querySelector('[data-copy-both]')], [null, null, null]);
});

test('la ficha de una persona activa con rol: su rol en el selector y «Puede entrar»', async (t) => {
  const { ficha } = await abrirFichaDe(t, ANA.id);
  assert.deepEqual([ficha().querySelector('input[name="role"]').value, ficha().querySelector('[data-marca="avatar-de-la-ficha"]').className, ficha().querySelector('[data-access]').getAttribute('aria-label'), textoDe(ficha().querySelector('[data-marca="acceso-de-la-ficha"]'))], ['r-agente', 'pp-av', 'Desactivar acceso', 'Puede entrar']);
});

test('la ficha propia: «(tú)» y nada que cambiar', async (t) => {
  const { ficha } = await abrirFichaDe(t, YO.id);
  assert.equal(ficha().querySelector('[data-marca="nombre-de-la-ficha"]').textContent, 'Gestora (tú)');
  assert.deepEqual([ficha().querySelector('[data-pick]:has(input[name="role"]) [data-pick-btn]').disabled, ficha().querySelector('[data-pick]:has(input[name="rule"]) [data-pick-btn]').disabled, ficha().querySelector('[data-access]').disabled], [true, true, true]);
  assert.equal([...ficha().querySelectorAll('[data-view], [data-g]')].every((caja) => caja.disabled), true);
  assert.deepEqual([ficha().querySelector('[data-marca="acciones-de-la-ficha"]'), ficha().querySelector('[data-marca="pie-de-la-ficha"]')], [null, null]);
  assert.deepEqual([textosSueltos(ficha(), '[data-marca="perfil-de-la-ficha"]'), textosSueltos(ficha(), '[data-marca="permisos-de-la-ficha"]')], [[], []]);
});

for (const [base, aviso] of [
  [null, 'La instancia aún no tiene base de conocimiento.'],
  [{ name: 'B', groupsError: 'Sin la <clave> del dueño.' }, 'Sin la <clave> del dueño.'],
  [{ name: 'B' }, 'La base aún no tiene su clave de poder, así que SIA no puede leer sus proyectos.'],
  [{ name: 'Base <SIA>', groups: [] }, '«Base <SIA>» aún no tiene proyectos: créalos en Administración.'],
]) {
  test(`el conocimiento, cuando no hay proyectos que enseñar: ${aviso}`, async (t) => {
    const { ficha } = await abrirFichaDe(t, LUIS.id, { rutas: { 'GET /api/knowledge/base': () => ({ status: 200, body: { base } }) } });
    assert.equal(ficha().querySelector('[data-marca="aviso-de-conocimiento"]').textContent, aviso);
  });
}

test('sin reglas, el selector de prioridad dice «Regla básica» y no se abre', async (t) => {
  const { ficha } = await abrirFichaDe(t, LUIS.id, { rutas: { 'GET /api/users/rules': () => ({ status: 200, body: { rules: [] } }) } });
  assert.deepEqual([ficha().querySelector('[data-pick]:has(input[name="rule"]) [data-pick-btn]').disabled, ficha().querySelector('[data-pick]:has(input[name="rule"]) [data-pick-label]').textContent, ficha().querySelector('input[name="rule"]').value], [true, 'Regla básica', '']);
});

test('tocar una vista la deja personalizada; un proyecto se da o se quita; el acceso se cambia; y «Guardar» se enciende', async (t) => {
  const { ficha } = await abrirFichaDe(t, ANA.id);
  await pulsar(ficha().querySelector('[data-view="lab"] .b-name'));
  assert.deepEqual([ficha().querySelector('input[name="role"]').value, encendidas(ficha(), 'data-view')], ['', ['chat', 'issues', 'lab']]);
  await pulsar(ficha().querySelector('[data-g="g1"]'));
  await pulsar(ficha().querySelector('[data-g="g2"] span'));
  assert.deepEqual(encendidas(ficha(), 'data-g'), []);
  await pulsar(ficha().querySelector('[data-g="g2"]'));
  assert.deepEqual(encendidas(ficha(), 'data-g'), ['g2']);
  await pulsar(ficha().querySelector('[data-access] .knob'));
  assert.deepEqual([textoDe(ficha().querySelector('[data-marca="acceso-de-la-ficha"]')), ficha().querySelector('[data-marca="avatar-de-la-ficha"]').className], ['Sin acceso', 'pp-av off']);
  assert.deepEqual([ficha().querySelector('[data-save]').disabled, ficha().querySelector('[data-discard]').disabled, ficha().querySelector('[data-marca="pie-de-la-ficha"]').className], [false, false, 'pp-save dirty']);
  await pulsar(ficha().querySelector('[data-discard]'));
  assert.deepEqual([encendidas(ficha(), 'data-view'), encendidas(ficha(), 'data-g'), ficha().querySelector('[data-save]').disabled], [['chat', 'issues'], ['g1', 'g2'], true]);
});

test('elegir un rol trae sus vistas y su regla; elegir el que ya tiene no cambia nada; elegir una regla la deja personalizada', async (t) => {
  const { raiz, ficha } = await abrirFichaDe(t, LUIS.id);
  await elegir(raiz, 'role', 'r-agente');
  assert.deepEqual([ficha().querySelector('input[name="role"]').value, encendidas(ficha(), 'data-view'), ficha().querySelector('input[name="rule"]').value], ['r-agente', ['chat', 'issues'], 'regla-u']);
  await pulsar(ficha().querySelector('[data-view="lab"]'));
  await elegir(raiz, 'role', 'r-agente');
  assert.deepEqual(encendidas(ficha(), 'data-view'), ['chat', 'issues']);
  await pulsar(ficha().querySelector('[data-view="lab"]'));
  await elegir(raiz, 'rule', 'regla-u');
  assert.deepEqual(encendidas(ficha(), 'data-view'), ['chat', 'issues', 'lab']);
  await elegir(raiz, 'role', 'r-agente');
  await elegir(raiz, 'rule', 'regla-b');
  assert.deepEqual([ficha().querySelector('input[name="role"]').value, ficha().querySelector('input[name="rule"]').value, encendidas(ficha(), 'data-view')], ['', 'regla-b', ['chat', 'issues']]);
});

test('guardar manda la cuenta y los proyectos que cambian, avisa, recarga y deja la ficha al día; con doble clic, una vez', async (t) => {
  const datos = { equipo: [YO, LUIS, ANA] };
  const { ficha, llamadas, avisos } = await abrirFichaDe(t, LUIS.id, { rutas: {
    'GET /api/users': () => ({ status: 200, body: { users: datos.equipo } }),
    'PUT /api/users/u-luis': () => ({ status: 200, body: { ok: true } }),
    'PUT /api/knowledge/people/u-luis/projects': () => ({ status: 200, body: { ok: true } }),
  } });
  await pulsar(ficha().querySelector('[data-access]'));
  await pulsar(ficha().querySelector('[data-g="g2"]'));
  datos.equipo = [YO, { ...LUIS, active: true, views: [...LUIS.views, 'lab'], knowledge: [{ base_id: 'b1', groups: [{ id: 'g1' }, { id: 'g2' }] }] }, ANA];
  ficha().querySelector('[data-save]').click();
  ficha().querySelector('[data-save]').click();
  await asentar();
  assert.deepEqual(llamadas.filter(({ clave }) => clave.startsWith('PUT')).map(({ clave, cuerpo }) => [clave, cuerpo]), [['PUT /api/users/u-luis', { active: true }], ['PUT /api/knowledge/people/u-luis/projects', { projects: ['g1', 'g2'] }]]);
  assert.deepEqual(avisos, ['Cambios de Luis <b>B</b> guardados']);
  assert.equal(llamadasA(llamadas, 'GET /api/users').length, 2);
  assert.deepEqual([ficha().querySelector('[data-save]').disabled, encendidas(ficha(), 'data-g'), encendidas(ficha(), 'data-view'), textoDe(ficha().querySelector('[data-marca="acceso-de-la-ficha"]'))], [true, ['g1', 'g2'], ['chat', 'metrics', 'lab'], 'Puede entrar']);
});

test('guardar solo proyectos no toca la cuenta; el aviso del bridge, si lo hay, sustituye al de siempre', async (t) => {
  const { ficha, llamadas, avisos } = await abrirFichaDe(t, LUIS.id, { rutas: {
    'PUT /api/users/u-luis': () => ({ status: 200, body: { ok: true, warning: 'Hecho, pero sin su clave.' } }),
    'PUT /api/knowledge/people/u-luis/projects': () => ({ status: 200, body: { ok: true } }),
  } });
  await pulsar(ficha().querySelector('[data-g="g2"]'));
  await pulsar(ficha().querySelector('[data-save]'));
  assert.deepEqual(llamadas.filter(({ clave }) => clave.startsWith('PUT')).map(({ clave }) => clave), ['PUT /api/knowledge/people/u-luis/projects']);
  await pulsar(ficha().querySelector('[data-access]'));
  await pulsar(ficha().querySelector('[data-save]'));
  assert.deepEqual(avisos, ['Cambios de Luis <b>B</b> guardados', 'Hecho, pero sin su clave.']);
});

test('si el bridge no guarda, su motivo sale en la ficha y «Guardar» se puede volver a pulsar', async (t) => {
  const { ficha } = await abrirFichaDe(t, LUIS.id, { rutas: { 'PUT /api/users/u-luis': () => ({ status: 400, body: { error: 'Escribe la contraseña nueva.' } }) } });
  await pulsar(ficha().querySelector('[data-access]'));
  await pulsar(ficha().querySelector('[data-save]'));
  assert.deepEqual([ficha().querySelector('[data-save-msg]').textContent, ficha().querySelector('[data-save]').disabled], ['Escribe la contraseña nueva.', false]);
});

test('si tras guardar la persona ya no está en el equipo, vuelve a la lista', async (t) => {
  const datos = { equipo: [YO, LUIS, ANA] };
  const { raiz, pantallas } = await abrirFichaDe(t, LUIS.id, { rutas: {
    'GET /api/users': () => ({ status: 200, body: { users: datos.equipo } }),
    'PUT /api/users/u-luis': () => ({ status: 200, body: { ok: true } }),
  } });
  await pulsar(raiz.querySelector('[data-access]'));
  datos.equipo = [YO, ANA];
  await pulsar(raiz.querySelector('[data-save]'));
  assert.deepEqual([pantallas.at(-1), raiz.querySelector('[data-person-screen]').hidden, raiz.querySelector('[data-save-msg]').textContent], [null, true, '']);
});

test('contraseña nueva: se genera en su hueco, se escribe, se cambia por otra, se copia y se guarda con lo demás; pulsarla otra vez la quita', async (t) => {
  conPortapapeles(t, async () => {});
  const claves = ['AAAAAAAAAA', 'BBBBBBBBBB'].map((letras) => [...letras].map((letra) => letra.charCodeAt(0) - 65));
  t.mock.method(crypto, 'getRandomValues', (lista) => lista.map((_, i) => claves[0][i]));
  const { ficha, llamadas, avisos } = await abrirFichaDe(t, LUIS.id, { rutas: { 'PUT /api/users/u-luis': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(ficha().querySelector('[data-new-pw]'));
  assert.deepEqual([ficha().querySelector('[data-edit-pw]').value, ficha().querySelector('[data-new-pw]').className, ficha().querySelector('[data-marca="pie-de-la-ficha"]').className, ficha().querySelector('[data-marca="contrasena-nueva"] [data-marca="titulo-de-la-clave"]').textContent], ['AAAAA-AAAAA', 'pp-act on', 'pp-save dirty', 'Contraseña nueva']);
  await pulsar(ficha().querySelector('[data-new-pw]'));
  assert.equal(ficha().querySelector('[data-edit-pw]'), null);
  await pulsar(ficha().querySelector('[data-new-pw]'));
  escribirEn(ficha().querySelector('[data-edit-pw]'), 'otra-clave');
  await pulsar(ficha().querySelector('[data-pw-copy]'));
  claves[0] = claves[1];
  await pulsar(ficha().querySelector('[data-pw-regen]'));
  assert.equal(ficha().querySelector('[data-edit-pw]').value, 'BBBBB-BBBBB');
  await pulsar(ficha().querySelector('[data-save]'));
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/users/u-luis')[0].cuerpo, { password: 'BBBBB-BBBBB' });
  assert.deepEqual(avisos, ['Copiado', 'Cambios de Luis <b>B</b> guardados']);
});

test('escribir la contraseña nueva enciende «Guardar» y «Descartar» sin repintar', async (t) => {
  const { ficha } = await abrirFichaDe(t, LUIS.id, { rutas: { 'PUT /api/users/u-luis': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar(ficha().querySelector('[data-new-pw]'));
  await pulsar(ficha().querySelector('[data-discard]'));
  assert.equal(ficha().querySelector('[data-save]').disabled, true);
  await pulsar(ficha().querySelector('[data-new-pw]'));
  ficha().querySelector('[data-save]').disabled = true;
  ficha().querySelector('[data-discard]').disabled = true;
  ficha().querySelector('[data-marca="pie-de-la-ficha"]').classList.remove('dirty');
  const campo = ficha().querySelector('[data-edit-pw]');
  escribirEn(campo, 'mi-clave-1');
  assert.deepEqual([ficha().querySelector('[data-edit-pw]'), ficha().querySelector('[data-save]').disabled, ficha().querySelector('[data-discard]').disabled, ficha().querySelector('[data-marca="pie-de-la-ficha"]').classList.contains('dirty')], [campo, false, false, true]);
});

test('borrar: pide escribir su email; con otro, lo dice; con el suyo (sin mayúsculas ni espacios), la borra, avisa y vuelve a la lista', async (t) => {
  const datos = { equipo: [YO, LUIS, ANA] };
  const { raiz, ficha, llamadas, avisos, pantallas } = await abrirFichaDe(t, LUIS.id, { rutas: {
    'GET /api/users': () => ({ status: 200, body: { users: datos.equipo } }),
    'DELETE /api/users/u-luis': () => ({ status: 200, body: { ok: true } }),
  } });
  await pulsar(ficha().querySelector('[data-foot="delete"]'));
  assert.deepEqual([document.activeElement, ficha().querySelector('[data-foot="delete"]').className, ficha().querySelector('[data-marca="confirmar-el-borrado"]').title], [ficha().querySelector('[data-foot-confirm]'), 'pp-act danger on', 'No se puede deshacer: para cortarle el acceso sin borrarla, desactívala']);
  ficha().querySelector('[data-foot-confirm]').value = 'ana@sia.test';
  await pulsar(ficha().querySelector('[data-foot-ok]'));
  assert.deepEqual([ficha().querySelector('[data-foot-msg]').textContent, llamadasA(llamadas, 'DELETE /api/users/u-luis').length], ['El email no coincide.', 0]);
  ficha().querySelector('[data-foot-confirm]').value = ' LUIS@sia.test ';
  datos.equipo = [YO, ANA];
  ficha().querySelector('[data-foot-ok]').click();
  ficha().querySelector('[data-foot-ok]').click();
  await asentar();
  assert.deepEqual([llamadasA(llamadas, 'DELETE /api/users/u-luis').length, avisos, pantallas.at(-1), raiz.querySelectorAll('[data-marca="fila-de-persona"]').length], [1, ['Persona borrada'], null, 2]);
});

test('borrar: el aviso del bridge, si lo hay; si no la borra, su motivo y el botón otra vez pulsable; «Cancelar» y volver a pulsar recogen la pregunta', async (t) => {
  const respuestas = [{ status: 403, body: { error: 'No puedes borrar tu propio usuario.' } }, { status: 200, body: { ok: true, warning: 'Borrada, pero sin quitar su clave.' } }];
  const { ficha, avisos } = await abrirFichaDe(t, LUIS.id, { rutas: { 'DELETE /api/users/u-luis': () => respuestas.shift() } });
  await pulsar(ficha().querySelector('[data-foot="delete"]'));
  await pulsar(ficha().querySelector('[data-foot-cancel]'));
  assert.equal(ficha().querySelector('[data-marca="confirmar-el-borrado"]'), null);
  await pulsar(ficha().querySelector('[data-foot="delete"]'));
  await pulsar(ficha().querySelector('[data-foot="delete"]'));
  assert.equal(ficha().querySelector('[data-marca="confirmar-el-borrado"]'), null);
  await pulsar(ficha().querySelector('[data-foot="delete"]'));
  ficha().querySelector('[data-foot-confirm]').value = 'luis@sia.test';
  await pulsar(ficha().querySelector('[data-foot-ok]'));
  assert.deepEqual([ficha().querySelector('[data-foot-msg]').textContent, ficha().querySelector('[data-foot-ok]').disabled], ['No puedes borrar tu propio usuario.', false]);
  await pulsar(ficha().querySelector('[data-foot-ok]'));
  assert.deepEqual(avisos, ['Borrada, pero sin quitar su clave.']);
});

test('volver sin cambios vuelve a la lista; con cambios o una contraseña nueva, pregunta y solo descarta si se confirma', async (t) => {
  relojDePrueba(t);
  const { raiz, ficha, pantallas } = await abrirFichaDe(t, LUIS.id);
  pantallas.at(-1).back();
  await asentar();
  assert.equal(pantallas.at(-1), null);
  await pulsar(raiz.querySelector('[data-id="u-luis"]'));
  await pulsar(ficha().querySelector('[data-access]'));
  const volver = pantallas.at(-1).back;
  volver();
  await asentar();
  assert.deepEqual([enDialogo('titulo-del-dialogo').textContent, enDialogo('cuerpo-del-dialogo').innerHTML, enDialogo('dialogo').hidden], ['Cambios sin guardar', '<p class="dlg-lead">Si vuelves al equipo se pierden los cambios de esta persona.</p>', false]);
  await pulsar(enDialogo('cancelar'));
  assert.equal(ficha().hidden, false);
  await dejarReposar(t);
  volver();
  await asentar();
  assert.equal(enDialogo('aceptar').textContent, 'Descartar cambios');
  await pulsar(enDialogo('aceptar'));
  assert.deepEqual([ficha().hidden, pantallas.at(-1), raiz.classList.contains('open')], [true, null, false]);
  await dejarReposar(t);
  await pulsar(raiz.querySelector('[data-id="u-luis"]'));
  await pulsar(ficha().querySelector('[data-new-pw]'));
  pantallas.at(-1).back();
  await asentar();
  assert.equal(enDialogo('dialogo').hidden, false);
});

test('recargar con la ficha abierta la repinta con lo nuevo; si la persona ya no está, vuelve a la lista', async (t) => {
  const datos = { equipo: [YO, LUIS, ANA] };
  const { raiz, vista, ficha } = await abrirFichaDe(t, LUIS.id, { rutas: { 'GET /api/users': () => ({ status: 200, body: { users: datos.equipo } }) } });
  datos.equipo = [YO, { ...LUIS, name: 'Luis C' }, ANA];
  await vista.refresh();
  assert.equal(ficha().querySelector('[data-marca="nombre-de-la-ficha"]').textContent, 'Luis C');
  datos.equipo = [YO, ANA];
  await vista.refresh();
  assert.equal(raiz.querySelector('[data-person-screen]').hidden, true);
});

test('elegir el rol que ya tiene no le cambia las vistas guardadas; elegir la regla que ya tiene no la deja personalizada; escribir en el buscador no toca la ficha', async (t) => {
  const distinta = { ...ANA, id: 'u-distinta', views: ['chat'] };
  const { raiz, ficha } = await abrirFichaDe(t, distinta.id, { rutas: { 'GET /api/users': () => ({ status: 200, body: { users: [YO, distinta] } }) } });
  await elegir(raiz, 'role', 'r-agente');
  assert.deepEqual(encendidas(ficha(), 'data-view'), ['chat']);
  await elegir(raiz, 'rule', 'regla-u');
  assert.equal(ficha().querySelector('input[name="role"]').value, 'r-agente');
  escribirEn(raiz.querySelector('[data-q]'), 'r-admin');
  escribirEn(raiz.querySelector('[data-q]'), 'regla-b');
  await asentar();
  assert.deepEqual([ficha().querySelector('input[name="role"]').value, ficha().querySelector('input[name="rule"]').value, ficha().querySelector('[data-save]').disabled], ['r-agente', 'regla-u', true]);
});

test('borrar: aunque la recarga falle, sale de la ficha de quien ya no existe', async (t) => {
  const respuestas = { equipo: { status: 200, body: { users: [YO, LUIS, ANA] } } };
  const { raiz, ficha, pantallas } = await abrirFichaDe(t, LUIS.id, { rutas: {
    'GET /api/users': () => respuestas.equipo,
    'DELETE /api/users/u-luis': () => ({ status: 200, body: { ok: true } }),
  } });
  await pulsar(ficha().querySelector('[data-foot="delete"]'));
  ficha().querySelector('[data-foot-confirm]').value = 'luis@sia.test';
  respuestas.equipo = { status: 503, body: { error: 'Sin conexión.' } };
  await pulsar(ficha().querySelector('[data-foot-ok]'));
  assert.deepEqual([pantallas.at(-1), ficha().hidden, raiz.classList.contains('open')], [null, true, false]);
});

for (const [clave, error] of CLAVES_NUEVAS) {
  test(`la contraseña nueva «${clave.slice(0, 8)}» (${clave.length}) se manda tal cual, también vacía, y, si el bridge la rechaza, dice su motivo`, async (t) => {
    const { ficha, llamadas, avisos } = await abrirFichaDe(t, LUIS.id, { rutas: { 'PUT /api/users/u-luis': respuestaDelBridge(error, { ok: true }) } });
    await pulsar(ficha().querySelector('[data-new-pw]'));
    escribirEn(ficha().querySelector('[data-edit-pw]'), clave);
    await pulsar(ficha().querySelector('[data-save]'));
    assert.deepEqual(llamadasA(llamadas, 'PUT /api/users/u-luis')[0].cuerpo, { password: clave });
    assert.deepEqual(error ? [ficha().querySelector('[data-save-msg]').textContent, avisos] : [avisos.length], error ? [error, []] : [1]);
  });
}

test('vaciar la contraseña nueva deja su campo abierto aunque se repinte la ficha; «Contraseña nueva» lo cierra', async (t) => {
  const { ficha } = await abrirFichaDe(t, LUIS.id);
  await pulsar(ficha().querySelector('[data-new-pw]'));
  escribirEn(ficha().querySelector('[data-edit-pw]'), '');
  await pulsar(ficha().querySelector('[data-view="lab"]'));
  assert.deepEqual([ficha().querySelector('[data-edit-pw]').value, ficha().querySelector('[data-new-pw]').className, ficha().querySelector('[data-save]').disabled], ['', 'pp-act on', false]);
  await pulsar(ficha().querySelector('[data-view="lab"]'));
  await pulsar(ficha().querySelector('[data-new-pw]'));
  assert.deepEqual([ficha().querySelector('[data-edit-pw]'), ficha().querySelector('[data-save]').disabled], [null, true]);
});

for (const escrito of ['', '   ']) {
  test(`borrar con la confirmación «${escrito}» dice que el email no coincide sin borrar`, async (t) => {
    const { ficha, llamadas } = await abrirFichaDe(t, LUIS.id, { rutas: { 'DELETE /api/users/u-luis': () => ({ status: 200, body: { ok: true } }) } });
    await pulsar(ficha().querySelector('[data-foot="delete"]'));
    ficha().querySelector('[data-foot-confirm]').value = escrito;
    await pulsar(ficha().querySelector('[data-foot-ok]'));
    assert.deepEqual([ficha().querySelector('[data-foot-msg]').textContent, llamadasA(llamadas, 'DELETE /api/users/u-luis').length], ['El email no coincide.', 0]);
  });
}
