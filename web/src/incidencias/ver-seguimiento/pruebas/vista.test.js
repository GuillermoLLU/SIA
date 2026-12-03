import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertaHtml, plegadaHtml } from '../ayudantes-vista-notas.js';
import { listaHtml, panelHtml, pestanaHtml } from '../ayudantes-vista.js';
import { movimiento } from './ayudantes-puras.js';
import { AHORA } from './constantes.js';

test('una nota plegada: el avatar, quién, su etiqueta, Editar si es mía y reciente, cuándo se editó, su hora, su primera frase y quién la ve; abierta, el texto entero', () => {
  const nota = { key: 'n1', kind: 'note', src: 'sia', byId: 'u1', at: '2026-12-03 10:00', by: 'Ana Gil', text: 'Primera <b>. Segunda.', tag: 'analisis', visibility: 'private', edited: '2026-12-03 10:30' };
  const plegada = plegadaHtml(nota, 'u1', AHORA);
  assert.match(plegada, /^<li class="iss-feed-item nt-item v-private" data-note-key="n1"><span class="iss-avatar" aria-hidden="true">AG<\/span>/);
  assert.match(plegada, /<header><span class="iss-feed-did"><b>Ana Gil<\/b><span class="nt-tag" title="analisis">Análisis<\/span><\/span><button type="button" class="iss-feed-edit" data-edit-note="n1">Editar<\/button><small>editada HOY 10:30<\/small><time>HOY 10:00<\/time><\/header>/);
  assert.match(plegada, /<div class="iss-feed-text nt-box nt-folded" data-note-fold role="button" tabindex="0" aria-expanded="false"><span class="nt-first" data-marca="primera-frase">Primera &lt;b&gt;…<\/span><span class="nt-vis"><svg[^]*<\/svg>Privada<\/span><i class="nt-chev"><svg/);
  const abierta = abiertaHtml(nota, 'u2', AHORA);
  assert.match(abierta, /^<li class="iss-feed-item nt-item v-private open"/);
  assert.doesNotMatch(abierta, /data-edit-note/);
  assert.match(abierta, /aria-expanded="true"><span class="nt-vis"><svg[^]*<\/svg>Privada<\/span><div class="nt-text">Primera &lt;b&gt;. Segunda.<\/div><i class="nt-chev">/);
});

test('una nota de Remedy sin autor ni quién la ve lleva un interrogante y, sin texto, se queda sin caja; de una frase, corta', () => {
  const sinAutor = plegadaHtml({ key: 'r0', kind: 'note', src: 'remedy', at: '2026-12-01 10:00', by: '', text: 'Una sola frase.', tag: null, visibility: null }, 'u1', AHORA);
  assert.match(sinAutor, /class="iss-feed-item nt-item v-none" data-note-key="r0"><span class="iss-avatar unknown" aria-hidden="true">\?<\/span>/);
  assert.match(sinAutor, /<header><span class="iss-feed-did"><b>Alguien<\/b><\/span><time>01\/12 10:00<\/time><\/header>/);
  assert.match(sinAutor, /nt-folded nt-short"[^>]*><span class="nt-first" data-marca="primera-frase">Una sola frase.<\/span><i class="nt-chev">/);
  assert.doesNotMatch(abiertaHtml({ key: 'r1', kind: 'note', src: 'remedy', at: '2026-12-01 10:00', by: 'A', text: ' ', tag: 'INF', visibility: null }, 'u1', AHORA), /nt-box/);
  for (const [visibilidad, nombre] of [['internal', 'Interna'], ['public', 'Pública']]) assert.match(plegadaHtml({ key: 'x', kind: 'note', at: '2026-12-01 10:00', by: 'A', text: 'T', tag: null, visibility: visibilidad }, 'u1', AHORA), new RegExp(`v-${visibilidad}"[^]*<span class="nt-vis"><svg[^]*</svg>${nombre}</span>`));
});

test('una llamada lleva el teléfono, atendido o tachado, en el sitio del avatar, su etiqueta de Remedy y, en su caja, el número y lo que se habló', () => {
  const atendida = { key: 'n7', kind: 'note', src: 'sia', byId: 'u1', at: '2026-12-03 10:00', by: 'Ana', text: '+34 600 111 222 Dicen que ya va. Y más', tag: 'CALLOK', visibility: 'internal', edited: null };
  const plegada = plegadaHtml(atendida, 'u1', AHORA);
  assert.match(plegada, /^<li class="iss-feed-item nt-ev nt-call ok" data-note-key="n7"><span class="nt-ev-ic" aria-hidden="true"><svg[^>]*><path d="M22 16.92/);
  assert.match(plegada, /<span class="iss-feed-did"><b>Ana<\/b><span class="nt-tag" title="Llamada atendida">CALLOK<\/span><\/span><button type="button" class="iss-feed-edit" data-edit-note="n7">Editar<\/button><time>HOY 10:00<\/time>/);
  assert.match(plegada, /nt-folded"[^>]*><span class="nt-phone">\+34 600 111 222<\/span><span class="nt-first" data-marca="primera-frase">Dicen que ya va…<\/span><span class="nt-vis">/);
  assert.match(abiertaHtml(atendida, 'u1', AHORA), /^<li class="iss-feed-item nt-ev nt-call ok open"[^]*aria-expanded="true"><span class="nt-vis">[^]*<\/span><div class="nt-text"><span class="nt-phone">\+34 600 111 222<\/span>Dicen que ya va. Y más<\/div>/);
  const sinRespuesta = { key: 'r1', kind: 'note', src: 'remedy', at: '2026-12-01 11:00', by: 'LOLA', text: '', tag: 'CALLKO', visibility: null };
  assert.match(plegadaHtml(sinRespuesta, 'u1', AHORA), /nt-call ko" data-note-key="r1"><span class="nt-ev-ic" aria-hidden="true"><svg[^>]*><path d="M10.68 13.31[^]*<span class="nt-first" data-marca="primera-frase">No responden.<\/span><i class="nt-chev">/);
  assert.doesNotMatch(plegadaHtml({ ...sinRespuesta, tag: 'CALLOK' }, 'u1', AHORA), /nt-box/);
});

test('los movimientos: su icono y su frase, marcados los que cambian quién la lleva; el motivo de un traspaso, en su caja con su título', () => {
  assert.match(plegadaHtml(movimiento('claimed'), 'u1', AHORA), /^<li class="iss-feed-item nt-ev" data-note-key="m0"><span class="nt-ev-ic" aria-hidden="true"><svg[^]*<span class="iss-feed-did"><b>Ana<\/b> cogió la issue<\/span><time>01\/12 09:00<\/time>/);
  assert.match(plegadaHtml(movimiento('released'), 'u1', AHORA), /class="iss-feed-item nt-ev"[^]*<b>Ana<\/b> la devolvió a la cola</);
  assert.match(plegadaHtml(movimiento('transferred'), 'u1', AHORA), /class="iss-feed-item nt-ev strong"[^]*<b>Ana<\/b> la traspasó a <b>Eva &lt;b&gt;<\/b></);
  assert.match(plegadaHtml(movimiento('taken'), 'u1', AHORA), /strong"[^]*<b>Ana<\/b> la pasó a su mesa<\/span>/);
  assert.match(plegadaHtml(movimiento('taken', { from: 'Luis' }), 'u1', AHORA), /<b>Ana<\/b> la pasó a su mesa · la tenía <b>Luis<\/b><\/span>/);
  assert.match(plegadaHtml(movimiento('assigned'), 'u1', AHORA), /strong"[^]*<b>Ana<\/b> se la asignó a <b>Eva &lt;b&gt;<\/b> desde el Backlog</);
  assert.match(plegadaHtml(movimiento('raro<i>'), 'u1', AHORA), /class="iss-feed-item nt-ev" data-note-key="m0"><span class="nt-ev-ic" aria-hidden="true"><\/span>[^]*<span class="iss-feed-did">raro&lt;i&gt;<\/span>/);
  assert.doesNotMatch(plegadaHtml(movimiento('transferred'), 'u1', AHORA), /nt-box/);
  assert.match(plegadaHtml(movimiento('transferred', { text: 'Lo lleva ella. Mejor.' }), 'u1', AHORA), /nt-folded"[^>]*><span class="iss-feed-label">Motivo<\/span><span class="nt-first" data-marca="primera-frase">Lo lleva ella…<\/span><i class="nt-chev">/);
  assert.match(abiertaHtml({ key: 'm0', kind: 'move', type: 'transferred', at: '2026-12-01 09:00', by: 'Ana', to: 'Eva', from: null, text: 'Lo lleva ella.' }, 'u1', AHORA), /nt-ev strong open"[^]*aria-expanded="true"><div class="nt-top"><span class="iss-feed-label">Motivo<\/span><\/div><div class="nt-text">Lo lleva ella.<\/div>/);
});

test('la pestaña dice cuántas notas hay; la lista avisa si la foto no trae las de Remedy y, vacía, lo dice; el panel, todo plegado', () => {
  assert.deepEqual([pestanaHtml(0), pestanaHtml(3)], ['Seguimiento', 'Seguimiento<span>3</span>']);
  const entradas = [{ key: 'a', kind: 'note', at: '2026-12-01 10:00', by: 'A', text: 'Uno', tag: null, visibility: null }, { key: 'b', kind: 'note', at: '2026-12-01 11:00', by: 'B', text: 'Dos', tag: null, visibility: null }];
  const lista = listaHtml({ issue: { worklog: [] }, entradas, abiertas: new Set(['b']), yoId: 'u1', ahora: AHORA });
  assert.match(lista, /^<li class="iss-feed-item nt-item v-none" data-note-key="a">[^]*aria-expanded="false"[^]*data-note-key="b">[^]*aria-expanded="true"[^]*<\/li>$/);
  assert.equal(listaHtml({ issue: { worklog: null }, entradas: [], abiertas: new Set(), yoId: 'u1', ahora: AHORA }), '<li class="nt-warn" data-marca="faltan-las-de-remedy"><span>La foto cargada no trae las notas de Remedy: carga un CSV nuevo de la consulta.</span></li><li class="nt-empty" data-marca="sin-notas">Todavía no hay notas.</li>');
  const panel = panelHtml({ issue: { worklog: [] }, entradas, yoId: 'u1', ahora: AHORA });
  assert.match(panel, /^<div class="nt-scroll" data-notes-scroll><ol class="nt-list" data-notes-list><li[^]*<\/li><\/ol><\/div>$/);
  assert.doesNotMatch(panel, /aria-expanded="true"/);
});
