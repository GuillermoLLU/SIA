import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirLaVistaPrevia, cargarElMarco, de, fichas, informe, pieza, pulsar } from './ayudantes.js';
import { VARS } from './constantes.js';

test('al abrir: la pestaña que se mira, sin número ni ×, el informe componiéndose y Exportar PDF apagado mientras tanto', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  assert.deepEqual([fichas(), Boolean(de('[data-drop]')), pieza('titulo-de-la-vista-previa').textContent, pieza('exportar-el-pdf').disabled, Boolean(pieza('espera-de-la-vista-previa')), pieza('informe-de-la-vista-previa').className, pieza('informe-de-la-vista-previa').title], [['resumen'], false, 'Vista previa · Indra: resumen', true, true, 'mt-preview-sheet mt-preview-loading', 'Indra: resumen']);
  assert.deepEqual([document.activeElement === pieza('vista-previa'), pieza('vista-previa').getAttribute('aria-modal'), pieza('logo-de-la-espera').getAttribute('aria-hidden')], [true, 'true', 'true']);
});

test('el informe, en claro con el tema de la app, con su cabecera, cada pestaña y el logo de la app en una dirección completa', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  assert.match(informe(), new RegExp(`data-mode="light" style="${VARS}"`));
  assert.match(informe(), /<h1>Indra: resumen<\/h1>/);
  assert.match(informe(), /<p>arriba<\/p><h2 class="mt-rep-tab">Resumen<\/h2><section>resumen<\/section>/);
  assert.match(informe(), /<img class="mt-rep-logo" src="[a-z]+:\/\/[^"]*\/logo\.png"/);
});

test('al cargar el marco: quita la espera, le da la altura de su informe y enciende Exportar PDF', async (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  await cargarElMarco(t);
  assert.deepEqual([Boolean(pieza('espera-de-la-vista-previa')), pieza('informe-de-la-vista-previa').classList.contains('mt-preview-loading'), pieza('informe-de-la-vista-previa').style.height, pieza('exportar-el-pdf').disabled], [false, false, '0px', false]);
});

test('el «+» abre la lista con las demás; marcar varias y Añadir las suma en el orden de la vista, numeradas y con ×', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(de('[data-add-btn]'));
  assert.deepEqual([pieza('lista-de-pestanas').hidden, de('[data-add-btn]').getAttribute('aria-expanded')], [false, 'true']);
  pulsar(de('[data-add-opt="turnos"]'));
  pulsar(de('[data-add-opt="backlog"]'));
  assert.deepEqual([de('[data-add-apply]').disabled, de('[data-add-apply]').textContent, de('[data-add-opt="turnos"]').getAttribute('aria-selected'), de('[data-add-opt="turnos"]').classList.contains('mt-on')], [false, 'Añadir (2)', 'true', true]);
  pulsar(de('[data-add-apply]'));
  assert.deepEqual([fichas(), document.querySelectorAll('[data-drop]').length, Boolean(de('[data-add-pick]'))], [['resumen', 'backlog', 'turnos'], 3, false]);
  assert.match(informe(), /<h2 class="mt-rep-tab">1\. Resumen<\/h2>.*<h2 class="mt-rep-tab mt-rep-break">2\. Backlog<\/h2>.*3\. Turnos/s);
});

test('desmarcar una opción la quita de las que se añaden', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(de('[data-add-btn]'));
  pulsar(de('[data-add-opt="turnos"]'));
  pulsar(de('[data-add-opt="turnos"]'));
  assert.deepEqual([de('[data-add-apply]').disabled, de('[data-add-apply]').textContent, de('[data-add-opt="turnos"]').getAttribute('aria-selected'), de('[data-add-opt="turnos"]').classList.contains('mt-on')], [true, 'Añadir', 'false', false]);
});

test('el «+» otra vez, o un clic fuera de la lista, la cierra', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(de('[data-add-btn]'));
  pulsar(de('[data-add-btn]'));
  assert.deepEqual([pieza('lista-de-pestanas').hidden, de('[data-add-btn]').getAttribute('aria-expanded')], [true, 'false']);
  pulsar(de('[data-add-btn]'));
  pulsar(pieza('titulo-de-la-vista-previa'));
  assert.equal(pieza('lista-de-pestanas').hidden, true);
});

test('con todas las pestañas no hay «+», y un clic en la vista previa no falla', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog', 'turnos']);
  pulsar(pieza('titulo-de-la-vista-previa'));
  assert.deepEqual([Boolean(de('[data-add-pick]')), fichas()], [false, ['resumen', 'backlog', 'turnos']]);
});

test('la × de una pestaña la quita del informe', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  pulsar(de('[data-drop="resumen"]'));
  assert.deepEqual([fichas(), pieza('titulo-de-la-vista-previa').textContent], [['backlog'], 'Vista previa · Indra: backlog']);
});

test('cada cambio vuelve a componer el informe en un marco nuevo; el que se quita ya no enciende Exportar PDF', async (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  const antes = pieza('informe-de-la-vista-previa');
  pulsar(de('[data-drop="resumen"]'));
  antes.dispatchEvent(new window.Event('load'));
  t.mock.timers.tick(300);
  assert.deepEqual([antes.isConnected, pieza('informe-de-la-vista-previa') === antes, pieza('exportar-el-pdf').disabled, Boolean(pieza('espera-de-la-vista-previa'))], [false, false, true, true]);
});

test('la × de la ventana la cierra', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(pieza('cerrar-la-vista-previa'));
  assert.equal(Boolean(pieza('vista-previa')), false);
});

test('el informe lleva los estilos de la página, para verse igual que en la app', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  document.head.insertAdjacentHTML('beforeend', '<style>.mt-card { color: red; }</style>');
  pulsar(de('[data-drop="backlog"]'));
  assert.match(informe(), /<style>\.mt-card \{ color: red; \}<\/style>/);
});

test('tras cargar, un cambio vuelve a poner la espera y apaga Exportar PDF hasta el informe nuevo', async (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  await cargarElMarco(t);
  pulsar(de('[data-drop="backlog"]'));
  assert.deepEqual([document.querySelectorAll('[data-marca="espera-de-la-vista-previa"]').length, pieza('exportar-el-pdf').disabled], [1, true]);
});

test('añadir unas pestañas deja la lista sin ninguna marcada para la próxima vez', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(de('[data-add-btn]'));
  pulsar(de('[data-add-opt="turnos"]'));
  pulsar(de('[data-add-apply]'));
  pulsar(de('[data-add-btn]'));
  assert.deepEqual([de('[data-add-apply]').disabled, de('[data-add-apply]').textContent], [true, 'Añadir']);
});

test('si el marco vuelve a cargar, no pasa nada más', async (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  await cargarElMarco(t);
  await cargarElMarco(t);
  assert.equal(pieza('exportar-el-pdf').disabled, false);
});

test('con un doble clic en el «+», la lista se abre y se queda abierta', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(de('[data-add-btn]'), 1);
  pulsar(de('[data-add-btn]'), 2);
  assert.equal(pieza('lista-de-pestanas').hidden, false);
});

test('con un doble clic en una pestaña de la lista, queda marcada', (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  pulsar(de('[data-add-btn]'));
  pulsar(de('[data-add-opt="backlog"]'), 1);
  pulsar(de('[data-add-opt="backlog"]'), 2);
  assert.deepEqual([de('[data-add-opt="backlog"]').getAttribute('aria-selected'), de('[data-add-apply]').textContent, pieza('lista-de-pestanas').hidden], ['true', 'Añadir (1)', false]);
});

test('con un doble clic en Añadir o en la × de una pestaña, se hace una sola vez', (t) => {
  abrirLaVistaPrevia(t, ['resumen', 'backlog']);
  pulsar(de('[data-add-btn]'));
  pulsar(de('[data-add-opt="turnos"]'));
  const anadir = de('[data-add-apply]');
  pulsar(anadir, 1);
  pulsar(anadir, 2);
  const quitar = de('[data-drop="resumen"]');
  pulsar(quitar, 1);
  pulsar(quitar, 2);
  pulsar(de('[data-drop="backlog"]'), 2);
  assert.deepEqual(fichas(), ['backlog', 'turnos']);
});
