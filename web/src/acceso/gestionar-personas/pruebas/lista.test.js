import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { elegir, escribirEn, filas, idsDeFilas, llamadasA, montar, pulsar, textoDe } from './ayudantes.js';
import { ANA, LUIS, REGLAS, ROLES, YO } from './constantes.js';

test('la lista: avatar, nombre (con «(tú)»), email, rol o «Personalizado», regla, proyectos y si puede entrar', async (t) => {
  const { raiz } = await montar(t);
  assert.equal(textoDe(raiz.querySelector('[data-marca="cabecera-del-equipo"]')), 'PersonaRolPrioridadConocimientoAcceso');
  assert.deepEqual(filas(raiz), [
    'G Gestora (tú)gestora@sia.test Administrador Regla básica Sin conocimiento Puede entrar',
    'L< Luis <b>B</b>luis@sia.test Personalizado Urgencias Proyecto 1 Sin acceso',
    'AL Ana Lópezana@sia.test Agente Urgencias Proyecto 1Proyecto <2> Puede entrar',
  ]);
  const [yo, luis, ana] = raiz.querySelectorAll('[data-marca="fila-de-persona"]');
  assert.deepEqual([yo, luis, ana].map((fila) => [fila.dataset.id, fila.className, ...[...fila.children].map((celda) => celda.className)]), [
    [YO.id, 'pp-row', 'pp-av', 'pp-who', 'pp-cell', 'pp-cell', 'pp-kn', 'pp-state on'],
    [LUIS.id, 'pp-row off', 'pp-av', 'pp-who', 'pp-cell low', 'pp-cell', 'pp-kn', 'pp-state off'],
    [ANA.id, 'pp-row', 'pp-av', 'pp-who', 'pp-cell', 'pp-cell', 'pp-kn', 'pp-state on'],
  ]);
  assert.deepEqual([...raiz.querySelectorAll('[data-marca="conocimiento-de-la-fila"]')].map((celda) => [...celda.childNodes].map((etiqueta) => etiqueta.className)), [['pp-tag none'], ['pp-tag'], ['pp-tag', 'pp-tag']]);
  assert.equal(raiz.querySelector('[data-list]').childNodes.length, 4);
  assert.deepEqual([raiz.querySelector('[data-chips] [data-pick]:has(input[name="filter"])') !== null, raiz.querySelector('[data-chips] [data-pick]').className], [true, 'pick inline']);
  assert.equal(raiz.querySelector('[data-marca="nombre-de-la-fila"]').innerHTML, 'Gestora (tú)');
  assert.equal(luis.querySelector('[data-marca="nombre-de-la-fila"]').innerHTML, 'Luis &lt;b&gt;B&lt;/b&gt;');
});

test('sin reglas cargadas, la prioridad de cada cual se lee como «Regla básica»', async (t) => {
  const { raiz } = await montar(t, { rutas: { 'GET /api/users/rules': () => ({ status: 200, body: { rules: [] } }) } });
  assert.deepEqual([...raiz.querySelectorAll('[data-marca="regla-de-la-fila"]')].map((celda) => celda.textContent), ['Regla básica', 'Regla básica', 'Regla básica']);
});

test('el esqueleto: buscador, filtro, Roles y «+ Nueva persona»; la lista, la ficha y los roles, con solo la lista a la vista', async (t) => {
  const { raiz, roles } = await montar(t);
  assert.equal(textoDe(raiz.querySelector('[data-marca="botones-del-equipo"]')), 'Roles + Nueva persona');
  assert.equal(raiz.querySelector('[data-q]').placeholder, 'Buscar por nombre o email');
  assert.equal(raiz.querySelector('[data-metrics]'), null);
  assert.deepEqual([raiz.querySelector('[data-person-screen]').hidden, raiz.querySelector('[data-roles-screen]').hidden, raiz.classList.contains('open')], [true, true, false]);
  assert.equal(roles.montajes[0].host, raiz.querySelector('[data-roles-screen]'));
});

test('con la vista Métricas, «Métricas equipo» las abre', async (t) => {
  const { raiz, abiertasDeMetricas } = await montar(t, { metricas: true });
  assert.equal(raiz.querySelector('[data-metrics]').textContent, 'Métricas equipo');
  await pulsar(raiz.querySelector('[data-metrics]'));
  assert.equal(abiertasDeMetricas.length, 1);
});

test('el filtro: todas, uno por rol, personalizadas, sin conocimiento y desactivadas', async (t) => {
  const { raiz } = await montar(t);
  assert.deepEqual([...raiz.querySelectorAll('[data-chips] [data-pick-opt]')].map((opcion) => [opcion.dataset.pickOpt, opcion.textContent]), [['all', 'Todas'], ['r-admin', 'Administrador'], ['r-agente', 'Agente'], ['custom', 'Personalizado'], ['none', 'Sin conocimiento'], ['off', 'Desactivadas']]);
  for (const [filtro, esperados] of [['off', [LUIS.id]], ['none', [YO.id]], ['custom', [LUIS.id]], ['r-agente', [ANA.id]], ['all', [YO.id, LUIS.id, ANA.id]]]) {
    await elegir(raiz, 'filter', filtro);
    assert.deepEqual(idsDeFilas(raiz), esperados);
  }
});

test('si el rol del filtro deja de existir, al recargar vuelve a «Todas»', async (t) => {
  const datos = { roles: ROLES };
  const { raiz, vista } = await montar(t, { rutas: { 'GET /api/users/roles': () => ({ status: 200, body: { roles: datos.roles } }) } });
  await elegir(raiz, 'filter', 'r-agente');
  datos.roles = [ROLES[0]];
  await vista.refresh();
  assert.equal(raiz.querySelector('input[name="filter"]').value, 'all');
  assert.equal(filas(raiz).length, 3);
});

test('buscar por nombre o email, sin mayúsculas ni espacios alrededor; si nadie coincide, lo dice', async (t) => {
  const { raiz } = await montar(t);
  escribirEn(raiz.querySelector('[data-q]'), '  ANA@ ');
  assert.deepEqual(filas(raiz).map((fila) => fila.slice(0, 2)), ['AL']);
  escribirEn(raiz.querySelector('[data-q]'), 'nadie');
  assert.equal(raiz.querySelector('[data-marca="nadie-coincide"]').textContent, 'Nadie coincide con la búsqueda.');
  for (const vacio of ['', '   ']) {
    escribirEn(raiz.querySelector('[data-q]'), 'nadie');
    escribirEn(raiz.querySelector('[data-q]'), vacio);
    assert.equal(filas(raiz).length, 3);
  }
  assert.equal(raiz.querySelector('[data-marca="cabecera-del-equipo"]') !== null, true);
});

test('si el equipo no se puede cargar, lo dice con el motivo; buscar no enseña a nadie y el alta parte personalizada, sin roles ni reglas', async (t) => {
  const { raiz } = await montar(t, { rutas: { 'GET /api/users/rules': () => ({ status: 503, body: { error: 'La <base> no responde.' } }) } });
  assert.equal(raiz.querySelector('[data-list]').innerHTML, '<div class="pp-empty">No se pudo cargar: La &lt;base&gt; no responde.</div>');
  escribirEn(raiz.querySelector('[data-q]'), 'un');
  assert.deepEqual(filas(raiz), []);
  await pulsar(raiz.querySelector('[data-act="new"]'));
  const alta = raiz.querySelector('[data-person-screen]');
  assert.deepEqual([alta.querySelectorAll('[data-pick]:has(input[name="new-role"]) [data-pick-opt]').length, alta.querySelector('[data-pick]:has(input[name="new-rule"]) [data-pick-btn]').disabled, alta.querySelector('[data-pick]:has(input[name="new-role"]) [data-pick-label]').textContent], [0, true, 'Personalizado']);
});

test('«Roles» abre su sección con lo que cargó Equipo; recargar desde ella vuelve a pedir y la repinta; volver la cierra', async (t) => {
  const { raiz, vista, roles, pantallas, llamadas } = await montar(t);
  await vista.refresh();
  assert.equal(roles.repintadas, 0);
  await pulsar(raiz.querySelector('[data-act="roles"]'));
  assert.equal(roles.cerradas, 0);
  assert.deepEqual([roles.abiertas, raiz.querySelector('[data-roles-screen]').hidden, raiz.querySelector('[data-person-screen]').hidden, raiz.classList.contains('open')], [1, false, true, true]);
  assert.deepEqual(roles.montajes[0].dependencias.state(), { roles: ROLES, rules: REGLAS });
  assert.equal(pantallas.at(-1).parent, 'Equipo');
  await roles.montajes[0].dependencias.reload();
  assert.deepEqual([llamadasA(llamadas, 'GET /api/users').length, roles.repintadas], [3, 1]);
  const cerradas = roles.cerradas;
  pantallas.at(-1).back();
  assert.deepEqual([roles.cerradas, raiz.querySelector('[data-roles-screen]').hidden, raiz.classList.contains('open'), pantallas.at(-1)], [cerradas + 1, true, false, null]);
});

test('volver a la lista: desde la lista no hace nada; desde otra pantalla la enseña', async (t) => {
  const { raiz, vista, pantallas } = await montar(t);
  vista.reset();
  assert.equal(pantallas.length, 0);
  await pulsar(raiz.querySelector('[data-act="roles"]'));
  vista.reset();
  assert.deepEqual([pantallas.at(-1), raiz.querySelector('[data-roles-screen]').hidden], [null, true]);
  await pulsar(raiz.querySelector('[data-marca="fila-de-persona"][data-id="u-luis"]'));
  vista.reset();
  assert.deepEqual([pantallas.at(-1), raiz.querySelector('[data-person-screen]').hidden, raiz.classList.contains('open')], [null, true, false]);
});

test('un clic en la cabecera de la lista o en la barra no hace nada', async (t) => {
  const { raiz, pantallas } = await montar(t);
  await pulsar(raiz.querySelector('[data-marca="cabecera-del-equipo"]'));
  await pulsar(raiz.querySelector('[data-marca="barra-del-equipo"]'));
  assert.equal(pantallas.length, 0);
  await asentar();
});
