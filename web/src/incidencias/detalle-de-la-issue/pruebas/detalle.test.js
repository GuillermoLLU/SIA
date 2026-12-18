import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detalleHtml } from '../detalle-de-la-issue.js';
import { issue } from './ayudantes.js';

test('lo que dice el centro, escapado y con la fecha en que se reportó; sin descripción, lo dice', () => {
  assert.match(detalleHtml(issue()), /^<h4 class="iss-sub">Lo que dice el centro <span class="iss-low">· 29\/10 09:00<\/span><\/h4>\s*<div class="iss-notes">La PDA no &lt;arranca&gt;<\/div>/);
  assert.match(detalleHtml(issue({ notes: '' })), /<div class="iss-notes">Sin descripción\.<\/div>/);
});

test('la resolución de Remedy solo si la trae, escapada', () => {
  assert.doesNotMatch(detalleHtml(issue()), /Resolución en Remedy/);
  assert.match(detalleHtml(issue({ resolution: 'Cambio de <batería>' })), /<h4 class="iss-sub">Resolución en Remedy<\/h4><div class="iss-notes">Cambio de &lt;batería&gt;<\/div>/);
});

test('la ficha: categoría, grupo, el responsable en SIA, cuándo se reportó y su último cambio; el ticket del proveedor solo si lo tiene', () => {
  const html = detalleHtml(issue({ vendorTicket: 'SISUPAC-1 <x>' }));
  assert.match(html, /<dt>Categoría<\/dt><dd>Hardware<\/dd>\s*<dt>Grupo<\/dt><dd>AYS SOPORTE<\/dd>\s*<dt>Responsable<\/dt><dd data-marca="responsable">Lola &lt;Pérez&gt;<\/dd>\s*<dt>Reportada<\/dt><dd>29\/10 09:00<\/dd>\s*<dt>Último cambio<\/dt><dd>29\/10 11:30<\/dd>\s*<dt>Ticket proveedor<\/dt><dd>SISUPAC-1 &lt;x&gt;<\/dd>/);
  assert.doesNotMatch(detalleHtml(issue()), /Ticket proveedor|Marta Ruiz/);
});

test('sin categoría ni grupo, una raya; si nadie la tiene en SIA, lo dice aunque tenga responsable en Remedy; sin último cambio, una raya', () => {
  const html = detalleHtml(issue({ category: '', group: '', claimedBy: null, modified: '' }));
  assert.match(html, /<dt>Categoría<\/dt><dd>—<\/dd>\s*<dt>Grupo<\/dt><dd>—<\/dd>\s*<dt>Responsable<\/dt><dd data-marca="responsable">Nadie en SIA<\/dd>/);
  assert.match(html, /<dt>Último cambio<\/dt><dd>—<\/dd>/);
});

test('el detalle no tiene historial', () => {
  assert.doesNotMatch(detalleHtml(issue({ changes: [['2026-10-29 09:05', '', 'ASSIGNED']] })), /Historial|historial|iss-tl/);
});

test('el tipo de incidencia solo después de resolver en SIA: la categoría confirmada, escapada', () => {
  assert.match(detalleHtml(issue({ closing: { category: 'BBDD <x>', at: '2026-12-15T10:00:00.000Z' } })), /<dt>Categoría<\/dt><dd>Hardware<\/dd>\s*<dt>Tipo de incidencia<\/dt><dd data-marca="tipo-de-incidencia">BBDD &lt;x&gt;<\/dd>\s*<dt>Grupo<\/dt>/);
  assert.doesNotMatch(detalleHtml(issue({ closing: null })), /Tipo de incidencia/);
  assert.doesNotMatch(detalleHtml(issue()), /Tipo de incidencia/);
});
