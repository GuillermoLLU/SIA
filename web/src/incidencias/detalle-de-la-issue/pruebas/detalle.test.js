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

test('la ficha: categoría, grupo, responsable, cuándo se reportó y su último cambio; el ticket del proveedor solo si lo tiene', () => {
  const html = detalleHtml(issue({ vendorTicket: 'SISUPAC-1 <x>' }));
  assert.match(html, /<dt>Categoría<\/dt><dd>Hardware<\/dd>\s*<dt>Grupo<\/dt><dd>AYS SOPORTE<\/dd>\s*<dt>Responsable<\/dt><dd>Lola Pérez<\/dd>\s*<dt>Reportada<\/dt><dd>29\/10 09:00<\/dd>\s*<dt>Último cambio<\/dt><dd>29\/10 11:30<\/dd>\s*<dt>Ticket proveedor<\/dt><dd>SISUPAC-1 &lt;x&gt;<\/dd>/);
  assert.doesNotMatch(detalleHtml(issue()), /Ticket proveedor/);
});

test('sin categoría ni grupo, una raya; sin responsable, que no lo tiene nadie en Remedy; sin último cambio, una raya', () => {
  const html = detalleHtml(issue({ category: '', group: '', assignee: '', modified: '' }));
  assert.match(html, /<dt>Categoría<\/dt><dd>—<\/dd>\s*<dt>Grupo<\/dt><dd>—<\/dd>\s*<dt>Responsable<\/dt><dd>Nadie en Remedy<\/dd>/);
  assert.match(html, /<dt>Último cambio<\/dt><dd>—<\/dd>/);
});

test('el historial: cada cambio con su hora, de qué estado a cuál; sin estado de antes o sin cambio, solo el nuevo', () => {
  const html = detalleHtml(issue({ changes: [['2026-10-29 09:05', '', 'ASSIGNED'], ['2026-10-29 10:00', 'Assigned', 'In Progress'], ['2026-10-29 10:30', 'Pending', 'Pending'], ['2026-10-29 11:00', 'In Progress', 'Raro <x>']] }));
  assert.match(html, /<ol class="iss-tl" data-marca="historial"><li><time>29\/10 09:05<\/time>Asignada<\/li><li><time>29\/10 10:00<\/time>Asignada → En curso<\/li><li><time>29\/10 10:30<\/time>Pendiente<\/li><li><time>29\/10 11:00<\/time>En curso → Raro &lt;x&gt;<\/li><\/ol>/);
});

test('sin cambios de estado, lo dice', () => {
  assert.match(detalleHtml(issue({ changes: [] })), /<ol class="iss-tl" data-marca="historial"><li>Sin cambios de estado\.<\/li><\/ol>/);
});

test('un cambio sin estado nuevo, vacío o ausente, se queda solo con su hora', () => {
  const html = detalleHtml(issue({ changes: [['2026-10-29 09:05', 'Assigned', ''], ['2026-10-29 10:00', '', undefined]] }));
  assert.match(html, /<ol class="iss-tl" data-marca="historial"><li><time>29\/10 09:05<\/time>Asignada → <\/li><li><time>29\/10 10:00<\/time><\/li><\/ol>/);
});

test('el tipo de incidencia solo después de resolver en SIA: la categoría confirmada, escapada, con el aviso de cambiarla también en Remedy', () => {
  assert.match(detalleHtml(issue({ closing: { category: 'BBDD <x>', at: '2026-12-15T10:00:00.000Z' } })), /<dt>Categoría<\/dt><dd>Hardware<\/dd>\s*<dt>Tipo de incidencia<\/dt><dd data-marca="tipo-de-incidencia">BBDD &lt;x&gt;<small class="iss-low iss-remedy" data-marca="cambiar-en-remedy">Cámbiala también en Remedy: SIA aún no la envía\.<\/small><\/dd>\s*<dt>Grupo<\/dt>/);
  assert.doesNotMatch(detalleHtml(issue({ closing: null })), /Tipo de incidencia/);
  assert.doesNotMatch(detalleHtml(issue()), /Tipo de incidencia/);
});
