import test from 'node:test';
import assert from 'node:assert/strict';
import { workScreen, releaseDialogHtml, worklogHtml, firstLine, assistHtml, assistWaitHtml } from './work-screen.js';

const issue = (o = {}) => ({ id: 'INC1', text: 'PDA <sin imagen>', priority: 'HIGH', status: 'ASSIGNED', reason: '', notes: 'no <arranca>',
  resolution: '', category: 'SGA', group: 'AYS SOPORTE', assignee: '', reported: '2026-10-01 10:00', modified: '2026-10-01 11:00',
  vendorTicket: '', changes: [['2026-10-01 10:00', '', 'ASSIGNED']], related: '', prio: false, sisu: false, center: '100', link: '', claimedBy: null, ...o });
const now = new Date('2026-10-01T12:00:00');
// la recurrencia que manda el bridge (server/issues/recurrence.js), sin candidatas
const NO_RECURRENCE = { filters: { center: '100', module: '' }, method: { center: '100', module: '' }, options: { center: [{ code: '100', name: 'BR' }], module: ['PACKING'] }, centerName: 'BR', parent: null, children: [], candidates: [], note: 'Sin recurrencia: no hay otras.', editable: false,
  steps: { recurrence: false, background: false }, background: { found: [], note: null, periods: [7, 30, 90] } };

test('la pantalla: cuatro pestañas (Detalle, Seguimiento, Categorización y Relaciones), Detalle por defecto, sin análisis de la IA y el texto escapado', () => {
  const html = workScreen({ issue: issue(), recurrence: NO_RECURRENCE, now, mine: false });
  assert.deepEqual([...html.matchAll(/data-wtab="([a-z]+)"/g)].map((m) => m[1]), ['detail', 'notes', 'categorization', 'recurrence'], 'las notas de Remedy y las del equipo, en una sola: Seguimiento');
  assert.match(html, /data-wtab="recurrence" aria-selected="false">Relaciones<\//);
  assert.match(html, /data-wpanel="recurrence" hidden/);
  assert.match(html, /data-wtab="categorization" aria-selected="false">Categorización</);
  assert.match(html, /data-wpanel="categorization" hidden/);
  assert.match(html, /data-wtab="detail" aria-selected="true"/);
  assert.match(html, /data-wtab="notes" aria-selected="false">Seguimiento</);
  assert.doesNotMatch(html, /Análisis de la IA|data-wpanel="ai"|data-wpanel="remedy"|data-wpanel="trail"/);
  assert.match(html, /data-wpanel="notes" hidden/);
  assert.match(html, /La foto cargada no trae las notas de Remedy/, 'sin la columna de notas, se avisa en Notas');
  assert.doesNotMatch(html, /data-chat-head|iss-chat-note/, 'la cabecera del chat la pinta el propio chat');
  assert.match(html, /<div class="iss-chat-body"><\/div>/);
  assert.doesNotMatch(html, /data-act="note"/);
  assert.match(html, /data-note-form/);
  assert.doesNotMatch(html, /Parecidas|Por conectar|data-wpanel="related"/, 'Relacionadas ya no está: la sustituye Recurrencia');
  assert.match(html, /PDA &lt;sin imagen&gt;/);
  assert.match(html, /no &lt;arranca&gt;/);
  assert.doesNotMatch(html, /data-release/);
});

test('Notas: las de Remedy y las de SIA juntas, con su número en la pestaña; abierta, la conversación', () => {
  const wl = [{ at: '2026-10-01 09:30', who: 'robot.siglo', text: 'No entra. Gracias.' }];
  const timeline = [{ at: '2026-10-01T08:00:00+00:00', type: 'claimed', by: 'Ana', to: 'Ana' }, { at: '2026-10-01T10:00:00+00:00', type: 'note', id: 4, by: 'Ana', byId: 'u1', text: 'Revisado.', visibility: 'internal', tag: null }];
  const html = workScreen({ issue: issue({ worklog: wl }), recurrence: NO_RECURRENCE, timeline, now, mine: false, tab: 'notes' });
  assert.match(html, /data-wtab="notes" aria-selected="true">Seguimiento<span>2<\/span>/, 'cuenta las notas, no los movimientos');
  assert.match(html, /data-wpanel="notes">/);
  assert.match(html, /data-note-key="r0"/);
  assert.match(html, /data-note-key="n4"/);
  assert.doesNotMatch(html, /La foto cargada no trae/);
});

test('mía y cogida en SIA: se puede devolver', () => {
  const html = workScreen({ issue: issue({ claimedBy: { id: 'u', name: 'Ana', at: '2026-10-01T10:30:00Z' } }), recurrence: NO_RECURRENCE, now, mine: true, tab: 'detail' });
  assert.match(html, /data-release/);
  assert.match(html, /data-wtab="detail" aria-selected="true"/);
});

test('el diálogo de devolver, la issue escapada', () => {
  const html = releaseDialogHtml('INC1', 'PDA <x>');
  assert.match(html, /iss-dlg-code">INC1</);
  assert.match(html, /PDA &lt;x&gt;/);
  assert.match(html, /Volverá a la cola/);
  assert.doesNotMatch(releaseDialogHtml('INC1'), /undefined/);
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

test('la primera línea de una nota, recortada a 90; el arranque de la resolución asistida', () => {
  assert.equal(firstLine('  una línea corta  '), 'una línea corta');
  assert.equal(firstLine('primera\nsegunda'), 'primera');
  assert.equal(firstLine('x'.repeat(95)), 'x'.repeat(90) + '…');
  assert.match(assistHtml(), /<button class="lab-btn primary ai-start-go" data-assist >Iniciar resolución asistida por IA<\/button>/);
  assert.doesNotMatch(assistHtml(), /ai-start-hint/);
  assert.match(assistWaitHtml(), /<div class="ai-start"><div class="ai-wait" data-wait><i class="ai-wait-spin"><\/i><span>Iniciando agente…<\/span>/); // pulsado: el aviso de arranque
  assert.match(assistHtml('Copilot <no> está'), /data-assist disabled>[^]*<p class="ai-start-hint">Copilot &lt;no&gt; está<\/p>/);
});

test('la cabecera de la issue: volver al panel, el título en una línea con su title, y las acciones', () => {
  const html = workScreen({ issue: issue({ text: 'Cola <llena>', priority: 'CRITICAL' }), recurrence: NO_RECURRENCE, now, mine: true });
  assert.match(html, /<header class="iss-work-h">\s*<button class="lab-btn primary" data-back>Volver al panel<\/button>\s*<h2 title="Cola &lt;llena&gt;">Cola &lt;llena&gt;<\/h2>/);
  assert.match(html, /<div class="iss-actions"><button class="lab-btn primary" data-act="resolve">Resolver<\/button><button class="lab-btn" data-act="escalate">Escalar<\/button><div class="iss-more">/, 'a la vista, Resolver y Escalar');
  assert.match(html, /data-more aria-expanded="false" aria-controls="iss-more-menu">Otras acciones<svg/);
  const menu = html.match(/<div class="iss-more-menu" id="iss-more-menu" hidden>([\s\S]*?)<\/div><\/div>/)[1];
  assert.deepEqual([...menu.matchAll(/<b>([^<]+)<\/b>/g)].map((m) => m[1]), ['Llamada', 'Contactar con el centro', 'Abrir WAR-ROOM', 'Dividir la issue', 'Traspasar', 'Devolver a la cola'], 'el resto, en «Otras acciones»');
  assert.match(menu, /<b>Contactar con el centro<\/b><\/button><hr><button type="button" data-act="warroom">[\s\S]*<b>Abrir WAR-ROOM<\/b><\/button><hr><button type="button" data-act="split">[\s\S]*<b>Dividir la issue<\/b><\/button><hr><button type="button" data-act="transfer">/, 'hablar con el centro, el WAR-ROOM, dividirla y soltarla, separados por una línea');
  assert.doesNotMatch(menu, /<small>/, 'solo el nombre de cada una, sin más texto');
  assert.match(menu, /data-release>/);
  assert.doesNotMatch(html, /Mi mesa|iss-state/);
  const notMine = workScreen({ issue: issue({ priority: 'CRITICAL' }), recurrence: NO_RECURRENCE, now, mine: false });
  assert.doesNotMatch(notMine, /data-act="split"|data-act="transfer"|data-release/, 'sin cogerla en SIA no se divide, ni se traspasa ni se devuelve');
  assert.match(notMine, /data-act="call">[\s\S]*data-act="contact">[\s\S]*<\/button><hr><button type="button" data-act="warroom">[\s\S]*<\/button><\/div><\/div>/, 'sin la línea de soltarla');
  const high = workScreen({ issue: issue({ priority: 'HIGH' }), recurrence: NO_RECURRENCE, now, mine: true });
  assert.doesNotMatch(high, /data-act="warroom"/, 'una alta, sin WAR-ROOM');
  assert.match(high, /<b>Contactar con el centro<\/b><\/button><hr><button type="button" data-act="split">[\s\S]*<\/button><hr><button type="button" data-act="transfer">/, 'y sin su grupo: del centro a dividirla y soltarla');
});

test('una issue pendiente de un tercero: en lugar del chat, reclamarle y traspasar, grandes; si es mía, también resolverla', () => {
  const html = workScreen({ issue: issue({ status: 'PENDING' }), recurrence: NO_RECURRENCE, now, mine: true });
  assert.match(html, /iss-pending-acts[\s\S]*data-act="chase">[\s\S]*Reclamar respuesta<\/span><em class="iss-big-still \w+">\d+ días? sin moverse<\/em>[\s\S]*data-act="transfer">[\s\S]*Traspasar/);
  assert.match(html, /<div class="iss-actions"><span class="iss-escalated"[\s\S]*?<\/span><\/span><button class="lab-btn primary" data-act="resolve">Resolver<\/button><div class="iss-more">/, 'escalada y mía: Resolver, tras a quién se escaló');
  assert.equal((html.match(/data-act="resolve"/g) || []).length, 1);
  assert.doesNotMatch(html, /data-act="escalate"|data-release|iss-chat-body/);
  assert.match(html, /iss-escalated[\s\S]*<div class="iss-more">[\s\S]*data-act="call">[\s\S]*data-act="contact">[\s\S]*<\/div><\/div><\/div>/, 'pendiente: a quién se escaló y, al lado, hablar con el centro en «Otras acciones»');
  assert.equal((html.match(/data-act="transfer"/g) || []).length, 1, 'Traspasar, solo el grande');
  assert.doesNotMatch(html, /data-act="warroom"/, 'pendiente de un tercero, sin WAR-ROOM');
  assert.match(html, /<div class="iss-actions"><span class="iss-escalated"[\s\S]*Escalada[\s\S]*desde el/, 'en la cabecera, que ya está escalada y desde cuándo');
  const notMine = workScreen({ issue: issue({ status: 'PENDING' }), recurrence: NO_RECURRENCE, now, mine: false });
  assert.match(notMine, /data-act="chase"/);
  assert.doesNotMatch(notMine, /data-act="transfer"/, 'sin cogerla en SIA, solo reclamar');
  assert.doesNotMatch(notMine, /data-act="resolve"/, 'de otra persona, no se resuelve');
});

test('la cabecera de una pendiente: a quién está escalada, desde que pasó a Pendiente, y los días en su color', () => {
  const pending = issue({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', modified: '2026-09-20 09:00',
    changes: [['2026-09-01 10:00', '', 'ASSIGNED'], ['2026-09-15 08:30', 'ASSIGNED', 'PENDING']] });
  const html = workScreen({ issue: pending, recurrence: NO_RECURRENCE, now, mine: true });
  assert.match(html, /<b>Escalada a Proveedor<\/b><span>desde el 15\/09 08:30<\/span>/);
  assert.match(html, /<em class="iss-big-still late">11 días sin moverse<\/em>/, 'siete días o más: hay que mirarla');
  assert.match(workScreen({ issue: { ...pending, reason: 'ESCALATED_ACCORDING_TO_PROCEDURE' }, recurrence: NO_RECURRENCE, now, mine: true }), /<b>Escalada<\/b>/);
});

test('datos de la issue: el primero, su estado ahora, desde cuándo y, si está pendiente, a quién espera', () => {
  const grid = (i) => workScreen({ issue: issue(i), recurrence: NO_RECURRENCE, now, mine: false }).split('iss-keys-grid">')[1];
  assert.match(grid({}), /^\s*<div class="k-status"><span>Estado<\/span><b>Asignada<\/b><small>desde el 01\/10 10:00<\/small><\/div>\s*<div class="k-sev/);
  assert.match(grid({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', changes: [['2026-10-01 11:30', 'In Progress', 'Pending']] }),
    /<b>Pendiente<\/b><small>Proveedor · 01\/10 11:30<\/small>/);
});

test('datos de la issue: en lugar de Asignada, la categorización del ticket (con su significado y su producto) y el ticket de proveedor', () => {
  const grid = (i) => workScreen({ issue: issue(i), recurrence: NO_RECURRENCE, now, mine: false }).split('iss-keys-grid">')[1].split('</div></div>')[0];
  const g = grid({ categorization: { product: ['AYS BR', 'ECOM', ''], productName: 'SISU <PACKING>', operational: 'BUG DEL SISTEMA' }, vendorTicket: 'ITD: SISUPAC-9211; SISUARCH-1130' });
  assert.ok(!g.includes('k-claimed') && !g.includes('<span>Asignada</span>'), 'sin el cuadro de Asignada');
  assert.ok(g.includes('<div class="k-category"><span>Categorización</span><b title="BUG DEL SISTEMA: '), 'con su significado');
  assert.ok(g.includes('>BUG DEL SISTEMA</b><small title="SISU &lt;PACKING&gt;">SISU &lt;PACKING&gt;</small>'));
  assert.ok(g.includes('<div class="k-vendor"><span>Ticket de proveedor</span><b class="iss-code" title="ITD: SISUPAC-9211; SISUARCH-1130">ITD: SISUPAC-9211; SISUARCH-1130</b>'));
  const empty = grid({});
  assert.ok(empty.includes('<b>Sin categorizar</b>'));
  assert.ok(empty.includes('<b class="iss-code">—</b><small>sin ticket</small>'));
});

test('Categorización: producto en tres niveles y su nombre, la operacional, lo vacío con raya y el texto escapado', () => {
  const html = workScreen({ issue: issue({ categorization: { product: ['AYS <CENTRO>', 'SGA', ''], productName: 'EWMS', operational: 'BUG DEL SISTEMA' } }), recurrence: NO_RECURRENCE, now, mine: false, tab: 'categorization' });
  const panel = html.slice(html.indexOf('data-wpanel="categorization"'), html.indexOf('data-wpanel="notes"'));
  assert.doesNotMatch(panel, /^data-wpanel="categorization" hidden/);
  assert.match(panel, /Categorización de producto<\/h4>[\s\S]*<dt>Nivel 1<\/dt><dd>AYS &lt;CENTRO&gt;<\/dd><dt>Nivel 2<\/dt><dd>SGA<\/dd><dt>Nivel 3<\/dt><dd>—<\/dd><dt>Nombre de producto<\/dt><dd>EWMS<\/dd>/);
  assert.match(panel, /Categorización operacional<\/h4>\s*<dl class="iss-kv"><dt>Categoría<\/dt><dd>BUG DEL SISTEMA<\/dd><\/dl>/);
});

const has = (html, text) => assert.ok(html.includes(text), `falta: ${text}`);

test('Recurrencia: la cuenta de la pestaña son las abiertas sin relacionar con esta, y su panel, lo de recurrence.js', () => {
  const cand = (id, o = {}) => ({ id, center: '100', text: id, priority: 'HIGH', status: 'ASSIGNED', reported: '', parent: null, children: [], root: id, inFamily: false, ...o });
  const recurrence = { ...NO_RECURRENCE, editable: true, candidates: [cand('INC2'), cand('INC3', { inFamily: true })] };
  const html = workScreen({ issue: issue(), recurrence, now, mine: true, tab: 'recurrence' });
  has(html, 'data-wtab="recurrence" aria-selected="true">Relaciones<span>1</span>');
  const panel = html.slice(html.indexOf('data-wpanel="recurrence"'));
  has(panel, 'data-rel-open data-step="recurrence">Buscar relaciones</button>');
  assert.doesNotMatch(workScreen({ issue: issue(), recurrence: NO_RECURRENCE, now, mine: false }), /data-wtab="recurrence"[^>]*>Relaciones<span>/, 'sin ninguna, sin número');
});

test('una escalada con el Jira resuelto: la cabecera lo dice y, en lugar de reclamar, diagnosticar o reabrir el escalado', () => {
  const done = issue({ status: 'PENDING', jira: { key: 'ERA-4178', state: 'resolved', at: '2026-12-07 18:17', status: 'Resolved' } });
  const html = workScreen({ issue: done, recurrence: NO_RECURRENCE, now, mine: true });
  assert.ok(html.includes('<span class="iss-jira-done" title="El Jira ERA-4178 está resuelto (Resolved)'));
  assert.ok(html.includes('>ERA-4178 resuelto el 07/12 18:17</span>'));
  assert.ok(html.includes('data-act="diagnose">') && html.includes('<span>Establecer diagnóstico</span><em class="iss-big-still ok">ERA-4178 resuelto</em>'));
  assert.ok(html.includes('data-act="reopen">') && html.includes('<span>Reabrir escalado</span>'));
  assert.ok(!html.includes('data-act="chase"'), 'nada que reclamar');
  assert.ok(html.includes('class="iss-card iss-pending-acts jira-done"'), 'diagnosticar y reabrir, juntos en la fila de Reclamar');
  assert.ok(html.includes('data-act="resolve">Resolver</button>'), 'y Resolver, en la cabecera');
  const open = workScreen({ issue: { ...done, jira: { key: 'ERA-4178', state: 'open' } }, recurrence: NO_RECURRENCE, now, mine: true });
  assert.ok(!open.includes('iss-jira-done') && open.includes('data-act="chase"'));
});
