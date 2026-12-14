import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resultadosHtml, ventanaHtml } from '../ayudantes-vista.js';
import { notaAbiertaHtml, notaPlegadaHtml, recientesHtml } from '../ayudantes-vista-notas.js';
import { POCAS_CIFRAS_HTML, TARJETA_HTML } from '../constantes-vista.js';
import { AHORA, ISSUE, RESULTADOS } from './constantes.js';

test('la tarjeta lleva el buscador numérico y la lista de lo encontrado, escondida; con pocas cifras, pide cuatro', () => {
  assert.match(TARJETA_HTML, /data-marca="llamada-de-un-centro"[\s\S]*Llamada de un centro<\/h3>/);
  assert.match(TARJETA_HTML, /<input data-incoming-q type="search" inputmode="numeric"[^>]*placeholder="Número de incidencia \(INC…\)"/);
  assert.match(TARJETA_HTML, /data-incoming-hits role="listbox" hidden><\/div>/);
  assert.equal(POCAS_CIFRAS_HTML, '<p class="inc-none" data-marca="pocas-cifras">Escribe al menos 4 cifras del número.</p>');
});

test('lo encontrado: cada issue con su número, lo buscado resaltado por el final, su título escapado, su centro, su estado y quién la lleva en SIA; la elegida, marcada', () => {
  const html = resultadosHtml(RESULTADOS, 'inc 2768-0', 1);
  assert.match(html, /aria-selected="false" data-incoming-open="INC000027680016">\s*<b class="inc-id">INC0000<u>27680<\/u>016<\/b><span class="inc-t">Uno &lt;a&gt;<\/span>\s*<small>Centro 101020 · En curso · glucia<\/small>/);
  assert.match(html, /aria-selected="true" data-incoming-open="INC000012768000">\s*<b class="inc-id">INC00001<u>27680<\/u>00<\/b>[\s\S]*<small>Centro — · Pendiente · sin coger en SIA<\/small>/);
  assert.match(html, /data-incoming-open="INC000099999999">\s*<b class="inc-id">INC000099999999<\/b>[\s\S]*<small>Centro 7 · Raro · sin coger en SIA<\/small>/);
  assert.equal((html.match(/<button/g) ?? []).length, 3);
  assert.match(resultadosHtml([{ ...RESULTADOS[0], id: 'INC1276801276800' }], '27680', 0), /<b class="inc-id">INC1276801<u>27680<\/u>0<\/b>/);
});

test('sin nada encontrado, lo dice con las cifras buscadas', () => {
  assert.equal(resultadosHtml([], 'INC <27680>', 0), '<p class="inc-none" data-marca="ninguna-incidencia">Ninguna incidencia con «27680» en la foto.</p>');
});

test('la ventana: el detalle de la issue, escapado, con su enlace a Remedy, la criticidad para cambiarla y los campos de la llamada con el botón apagado', () => {
  const html = ventanaHtml({ issue: ISSUE, recientes: [], total: 0, ahora: AHORA });
  assert.match(html, /<a href="https:\/\/remedy.test\/INC000027680016" target="_blank" rel="noopener" title="Abrir en Remedy">INC000027680016 ↗<\/a>/);
  assert.match(html, /<p class="inc-title">PDA &lt;sin&gt; red<\/p>/);
  assert.match(html, /<div class="k-sev inc-sev CRITICAL"><dt>Criticidad <em class="inc-sev-mark" data-marca="criticidad-cambiada" hidden>cambiada<\/em><\/dt><dd><div class="pick" data-pick>\s*<input type="hidden" name="priority" value="CRITICAL">/);
  assert.match(html, /id="inc-f-priority" class="pick-btn"[^>]*><span data-pick-label>Crítica<\/span><\/button>/);
  assert.deepEqual([...html.matchAll(/data-pick-opt="(\w+)" aria-selected="(\w+)">([^<]+)</g)].map(([, valor, elegida, nombre]) => [valor, elegida, nombre]), [['CRITICAL', 'true', 'Crítica'], ['HIGH', 'false', 'Alta'], ['MEDIUM', 'false', 'Media'], ['LOW', 'false', 'Baja']]);
  assert.match(html, /<\/div><small>priorizada<\/small><\/dd><\/div>/);
  assert.match(html, /<div class="k-origin sisu"><dt>Origen<\/dt><dd>SISU<\/dd><\/div>/);
  assert.match(html, /<div class=""><dt>Centro<\/dt><dd><span class="iss-code">101020<\/span><\/dd>/);
  assert.match(html, /<dt>Estado<\/dt><dd>Pendiente<\/dd>/);
  assert.match(html, /<dt>La lleva<\/dt><dd>LOLA PEREZ <small>en Remedy<\/small><\/dd>/);
  assert.match(html, /<dt>Creada<\/dt><dd>03\/12 09:30 <small>hace 3 h<\/small><\/dd>/);
  assert.match(ventanaHtml({ issue: { ...ISSUE, reported: '2026-12-<b 09:30' }, recientes: [], total: 0, ahora: AHORA }), /<dd>&lt;b\/12 09:30 <small>/);
  assert.match(html, /<div class="iss-notes inc-said">Se cae la &lt;red&gt;<\/div>/);
  assert.match(html, /Últimas notas <span class="iss-low">· 0<\/span><\/h4>\s*<p class="inc-none">Todavía no hay notas.<\/p>/);
  assert.match(html, /<input id="inc-f-phone" name="phone" type="tel"[^>]*data-marca="telefono-del-centro"/);
  assert.match(html, /<textarea id="inc-f-comment" name="comment"[^>]*data-marca="lo-que-se-hablo"><\/textarea>/);
  assert.match(html, /<span class="inc-falta" data-marca="falta-para-guardar">Falta: el teléfono\.<\/span><span class="inc-unsaved" data-marca="cambios-sin-guardar" hidden>Cambios sin guardar<\/span><button type="submit" class="lab-btn primary" data-marca="guardar-la-llamada" disabled>Guardar llamada<\/button>/);
});

test('la ventana sin enlace web a Remedy enseña el número sin enlace: ni vacío ni otra cosa que http o https', () => {
  for (const link of ['', undefined, 'javascript:alert(1)', 'ftp://remedy/x', ' https://remedy/x']) {
    const html = ventanaHtml({ issue: { ...ISSUE, status: 'ASSIGNED', link }, recientes: [], total: 0, ahora: AHORA });
    assert.match(html, /<\/h3><span>INC000027680016<\/span><\/header>/, String(link));
    assert.doesNotMatch(html, /<a /, String(link));
  }
  assert.match(ventanaHtml({ issue: { ...ISSUE, link: 'HTTP://remedy/x' }, recientes: [], total: 0, ahora: AHORA }), /<a href="HTTP:\/\/remedy\/x"/);
});

test('la ventana dice quién la lleva en SIA, o nadie; sin prioridad, criticidad ni estado conocidos, lo que traiga o una raya', () => {
  const enSia = ventanaHtml({ issue: { ...ISSUE, claimedBy: { name: 'Ana <b>' } }, recientes: [], total: 0, ahora: AHORA });
  assert.match(enSia, /<dt>La lleva<\/dt><dd>Ana &lt;b&gt; <small>en SIA<\/small><\/dd>/);
  const nadie = ventanaHtml({ issue: { ...ISSUE, assignee: '', priority: 'RARA', prio: false, sisu: false, center: '', status: '', notes: '' }, recientes: [], total: 0, ahora: AHORA });
  assert.match(nadie, /<dt>La lleva<\/dt><dd>Nadie<\/dd>/);
  assert.match(nadie, /<div class="k-sev inc-sev RARA">[^]*<span data-pick-label class="pick-ph">RARA<\/span>[^]*<\/div><\/dd><\/div>/);
  assert.match(nadie, /<div class="k-origin"><dt>Origen<\/dt><dd>SGA<\/dd><\/div>/);
  assert.match(nadie, /<dt>Centro<\/dt><dd><span class="iss-code">—<\/span><\/dd>/);
  assert.match(nadie, /<dt>Estado<\/dt><dd>—<\/dd>/);
  assert.match(nadie, /<div class="iss-notes inc-said">Sin descripción.<\/div>/);
  const sinCriticidad = ventanaHtml({ issue: { ...ISSUE, priority: undefined, prio: false, status: 'Closed' }, recientes: [], total: 0, ahora: AHORA });
  assert.match(sinCriticidad, /<div class="k-sev inc-sev ">[^]*<span data-pick-label class="pick-ph">—<\/span>/);
  assert.match(sinCriticidad, /<dt>Estado<\/dt><dd>Cerrada<\/dd>/);
  assert.match(ventanaHtml({ issue: { ...ISSUE, priority: 'HIGH' }, recientes: [], total: 0, ahora: AHORA }), /<span data-pick-label>Alta<\/span>[^]*<small>priorizada<\/small><\/dd>/);
});

test('las últimas notas dicen cuántas se enseñan de cuántas hay, en su lista, plegadas', () => {
  const recientes = [{ key: 'r0', at: '2026-12-03 10:00', by: 'Ana', text: 'Hola. Más', tag: null, visibility: null }];
  const html = ventanaHtml({ issue: ISSUE, recientes, total: 3, ahora: AHORA });
  assert.match(html, /Últimas notas <span class="iss-low">· 1 de 3<\/span><\/h4>\s*<ol class="nt-list inc-recent" data-incoming-recent><li class="iss-feed-item nt-item v-none" data-note-key="r0">/);
  assert.match(ventanaHtml({ issue: ISSUE, recientes, total: 1, ahora: AHORA }), /Últimas notas <span class="iss-low">· 1<\/span>/);
});

test('una nota plegada: el avatar con sus iniciales, quién, su etiqueta, su hora, su primera frase y quién la ve; abierta, el texto entero', () => {
  const nota = { key: 'n1', at: '2026-12-03 10:00', by: 'Ana Gil', text: 'Primera <b>. Segunda.', tag: 'analisis', visibility: 'private', edited: '2026-12-02 09:00' };
  const plegada = notaPlegadaHtml(nota, AHORA);
  assert.match(plegada, /^<li class="iss-feed-item nt-item v-private" data-note-key="n1"><span class="iss-avatar" aria-hidden="true">AG<\/span>/);
  assert.match(plegada, /<header><span class="iss-feed-did"><b>Ana Gil<\/b><span class="nt-tag" title="analisis">Análisis<\/span><\/span><small>editada 02\/12 09:00<\/small><time>HOY 10:00<\/time><\/header>/);
  assert.match(plegada, /<div class="iss-feed-text nt-box nt-folded" data-note-fold role="button" tabindex="0" aria-expanded="false"><span class="nt-first" data-marca="primera-frase">Primera &lt;b&gt;…<\/span><span class="nt-vis"><svg[^]*<\/svg>Privada<\/span><i class="nt-chev"><svg/);
  const abierta = notaAbiertaHtml(nota, AHORA);
  assert.match(abierta, /^<li class="iss-feed-item nt-item v-private open"/);
  assert.match(abierta, /<div class="iss-feed-text nt-box" data-note-fold role="button" tabindex="0" aria-expanded="true"><span class="nt-vis"><svg[^]*<\/svg>Privada<\/span><div class="nt-text">Primera &lt;b&gt;. Segunda.<\/div><i class="nt-chev">/);
});

test('una nota sin autor lleva un interrogante; sin etiqueta ni edición, solo su hora; sin texto, sin caja; de una frase, corta', () => {
  const sinAutor = notaPlegadaHtml({ key: 'r1', at: '2026-12-01 10:00', by: '', text: 'Una sola frase.', tag: null, visibility: null }, AHORA);
  assert.match(sinAutor, /<span class="iss-avatar unknown" aria-hidden="true">\?<\/span>/);
  assert.match(sinAutor, /<header><span class="iss-feed-did"><b>Alguien<\/b><\/span><time>01\/12 10:00<\/time><\/header>/);
  assert.match(sinAutor, /class="iss-feed-text nt-box nt-folded nt-short"[^>]*><span class="nt-first" data-marca="primera-frase">Una sola frase.<\/span><i class="nt-chev">/);
  assert.doesNotMatch(notaPlegadaHtml({ key: 'r2', at: '2026-12-01 10:00', by: 'Ana', text: ' \n ', tag: 'INF', visibility: 'public' }, AHORA), /nt-box/);
  for (const [visibilidad, nombre] of [['internal', 'Interna'], ['public', 'Pública']]) assert.match(notaPlegadaHtml({ key: 'x', at: '2026-12-01 10:00', by: 'A', text: 'T', tag: null, visibility: visibilidad }, AHORA), new RegExp(`v-${visibilidad}"[^]*<span class="nt-vis"><svg[^]*</svg>${nombre}</span>`));
});

test('una llamada atendida lleva el teléfono en el sitio del avatar, su etiqueta de Remedy y, en su caja, el número y lo que se habló', () => {
  const nota = { key: 'n7', at: '2026-12-02 10:00', by: 'Ana', text: 'Dicen <que> ya va. Y más', tag: 'CALLOK', visibility: 'internal' };
  const plegada = notaPlegadaHtml(nota, AHORA);
  assert.match(plegada, /^<li class="iss-feed-item nt-ev nt-call ok" data-note-key="n7"><span class="nt-ev-ic" aria-hidden="true"><svg[^>]*><path d="M22 16.92/);
  assert.match(plegada, /<header><span class="iss-feed-did"><b>Ana<\/b><span class="nt-tag" title="Llamada atendida">CALLOK<\/span><\/span><time>02\/12 10:00<\/time><\/header>/);
  assert.doesNotMatch(plegada, /nt-phone/);
  assert.match(plegada, /class="iss-feed-text nt-box nt-folded" data-note-fold[^>]*><span class="nt-first" data-marca="primera-frase">Dicen &lt;que&gt; ya va…<\/span><span class="nt-vis">/);
  const conTelefono = notaAbiertaHtml({ ...nota, text: '+34 600 111 222 Dicen que ya va' }, AHORA);
  assert.match(conTelefono, /^<li class="iss-feed-item nt-ev nt-call ok open"/);
  assert.match(conTelefono, /aria-expanded="true"><span class="nt-vis">[^]*<\/span><div class="nt-text"><span class="nt-phone">\+34 600 111 222<\/span>Dicen que ya va<\/div>/);
  assert.match(notaPlegadaHtml({ ...nota, text: '+34 600 111 222 Dicen que ya va' }, AHORA), /nt-folded nt-short"[^>]*><span class="nt-phone">\+34 600 111 222<\/span><span class="nt-first" data-marca="primera-frase">Dicen que ya va<\/span>/);
});

test('una llamada sin respuesta lleva el teléfono tachado y dice que no responden si no hay más; sin nada, sin caja', () => {
  const nota = { key: 'r1', at: '2026-12-01 11:00', by: 'LOLA', text: '600111222', tag: 'CALLKO', visibility: null };
  const html = notaPlegadaHtml(nota, AHORA);
  assert.match(html, /^<li class="iss-feed-item nt-ev nt-call ko" data-note-key="r1"><span class="nt-ev-ic" aria-hidden="true"><svg[^>]*><path d="M10.68 13.31/);
  assert.match(html, /<span class="nt-phone">600111222<\/span><span class="nt-first" data-marca="primera-frase">No responden.<\/span><i class="nt-chev">/);
  assert.match(notaPlegadaHtml({ ...nota, text: '' }, AHORA), /<span class="nt-first" data-marca="primera-frase">No responden.<\/span>/);
  assert.doesNotMatch(notaPlegadaHtml({ ...nota, text: '', tag: 'CALLOK' }, AHORA), /nt-box/);
});

test('las recientes se pintan en orden y plegadas', () => {
  const recientes = [{ key: 'a', at: '2026-12-01 10:00', by: 'A', text: 'Uno', tag: null, visibility: null }, { key: 'b', at: '2026-12-01 11:00', by: 'B', text: 'Dos', tag: null, visibility: null }];
  const html = recientesHtml(recientes, AHORA);
  assert.match(html, /data-note-key="a"[^]*aria-expanded="false"[^]*data-note-key="b"[^]*aria-expanded="false"/);
  assert.doesNotMatch(html, /aria-expanded="true"| open"/);
  assert.equal(recientesHtml([], AHORA), '');
});

test('abierta, una nota o una llamada sin nada que enseñar se queda sin caja; una llamada sin respuesta dice que no responden', () => {
  assert.doesNotMatch(notaAbiertaHtml({ key: 'r2', at: '2026-12-01 10:00', by: 'Ana', text: ' ', tag: 'INF', visibility: 'public' }, AHORA), /nt-box/);
  assert.match(notaAbiertaHtml({ key: 'r2', at: '2026-12-01 10:00', by: 'Ana', text: ' ', tag: 'INF', visibility: 'public' }, AHORA), /^<li class="iss-feed-item nt-item v-public open"/);
  assert.doesNotMatch(notaAbiertaHtml({ key: 'r3', at: '2026-12-01 10:00', by: 'Ana', text: '', tag: 'CALLOK', visibility: 'internal' }, AHORA), /nt-box/);
  assert.match(notaAbiertaHtml({ key: 'r4', at: '2026-12-01 10:00', by: 'Ana', text: '', tag: 'CALLKO', visibility: null }, AHORA), /^<li class="iss-feed-item nt-ev nt-call ko open"[^]*aria-expanded="true"><div class="nt-text">No responden.<\/div>/);
});

test('una pendiente enseña arriba a quién está escalada, escapado, con su ticket, los días sin moverse y Reclamar; sin ticket o sin fecha de su último movimiento, sin ellos; si no está pendiente, nada', () => {
  const html = ventanaHtml({ issue: { ...ISSUE, vendorTicket: 'TEC: <b>X-1</b>' }, recientes: [], total: 0, ahora: AHORA });
  assert.match(html, /<\/h3><div class="inc-esc" data-marca="escalada-de-la-llamada"><span><b>Escalada a Proveedor<\/b> · <span class="iss-code">TEC: &lt;b&gt;X-1&lt;\/b&gt;<\/span> <small>· 6 días sin moverse<\/small><\/span><button type="button" class="lab-btn" data-marca="reclamar-en-la-llamada">Reclamar<\/button><\/div><a /);
  const sinTicket = ventanaHtml({ issue: { ...ISSUE, vendorTicket: '' }, recientes: [], total: 0, ahora: AHORA });
  assert.match(sinTicket, /<b>Escalada a Proveedor<\/b> <small>· 6 días sin moverse<\/small>/);
  assert.match(ventanaHtml({ issue: { ...ISSUE, modified: '' }, recientes: [], total: 0, ahora: AHORA }), /<b>Escalada a Proveedor<\/b> · <span class="iss-code">TEC: WOSPAC-2087<\/span><\/span><button/);
  for (const status of ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', '']) {
    assert.doesNotMatch(ventanaHtml({ issue: { ...ISSUE, status }, recientes: [], total: 0, ahora: AHORA }), /data-marca="escalada-de-la-llamada"/, status);
  }
});
