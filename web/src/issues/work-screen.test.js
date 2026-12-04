import test from 'node:test';
import assert from 'node:assert/strict';
import { workScreen, worklogHtml, firstLine } from './work-screen.js';

const issue = (o = {}) => ({ id: 'INC1', text: 'PDA <sin imagen>', priority: 'HIGH', status: 'ASSIGNED', reason: '', notes: 'no <arranca>',
  resolution: '', category: 'SGA', group: 'AYS SOPORTE', assignee: '', reported: '2026-10-01 10:00', modified: '2026-10-01 11:00',
  vendorTicket: '', changes: [['2026-10-01 10:00', '', 'ASSIGNED']], related: '', prio: false, sisu: false, center: '100', link: '', claimedBy: null, ...o });
const now = new Date('2026-10-01T12:00:00');

test('la pantalla: tres pestañas (Detalle, Notas y Relacionadas), Detalle por defecto, sin análisis de la IA y el texto escapado', () => {
  const html = workScreen({ issue: issue(), sameCenter: [], now, mine: false, pestana: 'Seguimiento', seguimiento: '<div data-conversacion></div>', barra: '<form data-note-form></form>' });
  assert.deepEqual([...html.matchAll(/data-wtab="([a-z]+)"/g)].map((m) => m[1]), ['detail', 'notes', 'related'], 'las notas de Remedy y las del equipo, en una sola: Seguimiento');
  assert.match(html, /data-wtab="detail" aria-selected="true"/);
  assert.match(html, /data-wtab="notes" aria-selected="false">Seguimiento</);
  assert.doesNotMatch(html, /Análisis de la IA|data-wpanel="ai"|data-wpanel="remedy"|data-wpanel="trail"/);
  assert.match(html, /data-wpanel="notes" hidden/);
  assert.doesNotMatch(html, /data-chat-head|iss-chat-note/, 'la cabecera del chat la pinta el propio chat');
  assert.match(html, /<div class="iss-chat-body"><\/div>/);
  assert.doesNotMatch(html, /data-act="note"/);
  assert.match(html, /data-wpanel="notes" hidden>\s*<div data-conversacion><\/div>\s*<form data-note-form><\/form>\s*<\/div>/, 'la conversación y la barra de escribir que le dan, una bajo la otra');
  assert.match(html, /PDA &lt;sin imagen&gt;/);
  assert.doesNotMatch(html, /data-release/);
});

test('Seguimiento abierta: la pestaña y el panel con lo que le dan, a la vista', () => {
  const html = workScreen({ issue: issue(), sameCenter: [], now, mine: false, tab: 'notes', pestana: 'Seguimiento<span>2</span>', seguimiento: '<ol data-conversacion></ol>', barra: '' });
  assert.match(html, /data-wtab="notes" aria-selected="true">Seguimiento<span>2<\/span><\/button>/);
  assert.match(html, /data-wpanel="notes">\s*<ol data-conversacion><\/ol>/);
  assert.match(html, /data-wpanel="detail" hidden/);
});

test('las notas de Remedy en tarjetas (el panel del Backlog): con quién y cuándo, escapadas; vacías o sin columna, su aviso', () => {
  const wl = [{ at: '2026-10-06 14:40', who: 'ANA <L>', text: 'Llamada <al> centro' }, { at: '2026-10-06 15:10', who: 'LUIS', text: 'Sin respuesta' }];
  const html = worklogHtml(wl);
  assert.equal((html.match(/<details /g) || []).length, 2);
  assert.equal((html.match(/<details class="iss-wl-card" open>/g) || []).length, 1, 'solo la más reciente va abierta');
  assert.match(html, /^<div class="iss-wl"><details class="iss-wl-card" open>\s*<summary><b>LUIS<\/b>/, 'y es la primera');
  assert.match(html, /<details class="iss-wl-card">\s*<summary><b>ANA &lt;L&gt;<\/b><span class="iss-wl-peek">Llamada &lt;al&gt; centro<\/span><time>06\/10 14:40<\/time>/);
  assert.match(worklogHtml([{ at: '2026-10-01 09:30', who: 'X', text: 'hoy' }], new Date('2026-10-01T12:00:00')), /<time>HOY 09:30<\/time>/);
  const long = worklogHtml([{ at: '2026-10-06 14:40', who: 'X', text: 'a'.repeat(120) + '\nsegunda línea' }]);
  assert.match(long, new RegExp(`<span class="iss-wl-peek">${'a'.repeat(90)}…</span>`));
  assert.match(worklogHtml([]), /Sin notas de trabajo en Remedy/);
  assert.match(worklogHtml(undefined), /carga un CSV nuevo/);
});

test('la primera línea de una nota, recortada a 90', () => {
  assert.equal(firstLine('  una línea corta  '), 'una línea corta');
  assert.equal(firstLine('primera\nsegunda'), 'primera');
  assert.equal(firstLine('x'.repeat(95)), 'x'.repeat(90) + '…');
});

test('la cabecera de la issue: volver al panel, el título en una línea con su title, y las acciones que le dan', () => {
  const html = workScreen({ issue: issue({ text: 'Cola <llena>' }), sameCenter: [], cabecera: '<div data-acciones></div>' });
  assert.match(html, /<header class="iss-work-h">\s*<button class="lab-btn primary" data-back>Volver al panel<\/button>\s*<h2 title="Cola &lt;llena&gt;">Cola &lt;llena&gt;<\/h2>\s*<div data-acciones><\/div>\s*<\/header>/);
  assert.doesNotMatch(html, /Mi mesa|iss-state/);
});

test('una issue pendiente de un tercero: en lugar del chat, las acciones grandes que le dan', () => {
  const html = workScreen({ issue: issue({ status: 'PENDING' }), sameCenter: [], grandes: '<aside data-grandes></aside>' });
  assert.match(html, /<aside data-grandes><\/aside>/);
  assert.doesNotMatch(html, /iss-chat-body/);
  assert.doesNotMatch(workScreen({ issue: issue(), sameCenter: [], grandes: '<aside data-grandes></aside>' }), /data-grandes/);
});
