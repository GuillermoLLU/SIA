import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backlogHtml, filaHtml, paginaHtml, recargaHtml } from '../ayudantes-vista.js';
import { COLA_VACIA, NINGUNA } from '../constantes.js';
import { RECARGAR } from '../../compartido/constantes-iconos.js';
import { estado, filtro } from './ayudantes-puras.js';
import { AHORA, DE_AYER, ISSUES, VACIO } from './constantes.js';

const LATERAL = { abierta: () => 'INC2', html: (ahora) => `<p>lateral ${ahora.toISOString()}</p>` };

test('la página: el buscador y la barra en la cabecera, y el cuerpo debajo; sin barra no hay caja', () => {
  assert.deepEqual([paginaHtml('C', { buscador: 'B', barra: 'R' }), paginaHtml('C')], [
    '<div class="bl-page" data-marca="backlog"><header class="bl-head">B<div class="bl-bar">R</div></header>C</div>',
    '<div class="bl-page" data-marca="backlog"><header class="bl-head"></header>C</div>',
  ]);
});

test('una fila: su puesto, la criticidad, el centro (o una raya), el origen, si está priorizada, cuánto hace y el texto escapado; la abierta, marcada', () => {
  const [primera, , tercera] = ISSUES.map((i, n) => ({ ...i, rank: n + 1 }));
  const abierta = filaHtml(primera, 'INC1', AHORA);
  const otra = filaHtml(tercera, 'INC1', AHORA);
  assert.deepEqual([
    abierta.startsWith('<button class="bl-row on" data-id="INC1">'), abierta.includes('<span class="bl-rank">1</span>'), abierta.includes('<span class="iss-code">000123</span>'),
    abierta.includes('<span class="iss-prio">Priorizada por negocio</span>'), abierta.includes('<span class="iss-origin sisu">SISU</span>'), abierta.includes('hace 2 h'),
    otra.startsWith('<button class="bl-row" data-id="INC3">'), otra.includes('<span class="iss-code">—</span>'), otra.includes('iss-prio'), otra.includes('Pedido &lt;sin&gt; confirmar'), otra.includes('hace 30 min'),
  ], [true, true, true, true, true, true, true, true, false, true, true]);
});

test('la fecha que recarga: la de la foto con el icono, o «Actualizando…» mientras va', () => {
  assert.deepEqual([recargaHtml(false, { date: '29/10 08:05' }), recargaHtml(true, { date: '29/10 08:05' })], [`29/10 08:05${RECARGAR}`, `Actualizando…${RECARGAR}`]);
});

test('el Backlog: las siete tarjetas con sus cuentas y la marcada, la lista y el orden con su regla', () => {
  const html = backlogHtml(estado({ filtro: filtro({ severity: ['HIGH'] }) }));
  assert.deepEqual([
    (html.match(/class="bl-tile /g) || []).length, html.includes('data-key="severity" data-value="HIGH" aria-pressed="true"><span>Altas</span><b>1</b>'),
    html.includes('data-key="origin" data-value="sisu" aria-pressed="false"><span>SISU</span><b>0</b>'), (html.match(/class="bl-row/g) || []).length,
    html.includes('<b>1</b> de 3'), html.includes('data-key="all"'), html.includes('name="rule" value="basic"'), html.includes('Por centro'),
    html.includes('class="iss-date bl-reload"'), html.includes(' disabled'), html.includes('data-side'),
  ], [7, true, true, 1, true, true, true, true, true, false, false]);
});

test('sin filtro no dice cuántas se ven; cargando, la fecha se apaga; foto de otro día, en rojo; y el lateral, si hay una abierta, con su hora', () => {
  const sinFiltro = backlogHtml(estado());
  const cargando = backlogHtml(estado({ cargando: true, datos: DE_AYER, lateral: LATERAL }));
  assert.deepEqual([
    sinFiltro.includes('bl-shown'), cargando.includes('bl-reload stale" data-reload'), cargando.includes(' disabled>Actualizando…'),
    cargando.includes(`<aside class="bl-side" data-side aria-label="Detalle de la incidencia"><p>lateral ${AHORA.toISOString()}</p></aside>`), cargando.includes('<button class="bl-row on" data-id="INC2">'),
  ], [false, true, true, true, true]);
});

test('vacío: si el filtro no deja ninguna lo dice; si la cola está vacía, también; y el buscador lleva lo escrito escapado', () => {
  const ninguna = backlogHtml(estado({ filtro: filtro({ q: '"<x>' }) }));
  const vacia = backlogHtml(estado({ datos: VACIO }));
  assert.deepEqual([ninguna.includes(NINGUNA), ninguna.includes('value="&quot;&lt;x&gt;"'), vacia.includes(COLA_VACIA), vacia.includes('bl-list')], [true, true, true, false]);
});

test('cada tarjeta de origen y Priorizadas sale marcada cuando lo está en el filtro', () => {
  const html = backlogHtml(estado({ filtro: filtro({ origin: ['sisu', 'sga'], prio: true }) }));
  assert.deepEqual(['sisu', 'sga'].map((o) => html.includes(`data-value="${o}" aria-pressed="true"`)).concat(html.includes('data-key="prio" data-value="" aria-pressed="true"')), [true, true, true]);
});
