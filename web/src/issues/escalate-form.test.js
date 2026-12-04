import test from 'node:test';
import assert from 'node:assert/strict';
import { escalateForm, formDialogHtml, reviewListHtml, reviewScopeText, foundListHtml, requirementsHtml, draftPhases, filesHtml, ticketHtml, doneHtml, closePhases, linkedText, startValues, withoutLevel, searchingHtml, ticketDetailHtml } from './escalate-form.js';
import { findEscalations } from './escalate.js';
import { resolveBlocked } from './resolve-form.js';
import { DESTINATIONS } from './escalate-catalog.js';
import { OPEN_TICKETS } from './escalate-mock.js';

const issue = (o = {}) => ({ id: 'INC000027698079', priority: 'MEDIUM', status: 'IN_PROGRESS', vendorTicket: '', center: '100497', ...o });
const note = (text) => ({ at: '2026-10-28 10:30', who: 'ANA', text });
const ANALYSIS = note('Timeouts de 8 a 12 s en el túnel RFID');
const NOTES = [['initial', 'Situación inicial', 'No lee el túnel'], ['recurrence', 'Recurrencia', 'Ninguna abierta en el centro'], ['background', 'Antecedentes', 'Sin KB ni Jira'], ['analysis', 'Análisis', ANALYSIS.text]].map(([key, label, t]) => ({ key, label, note: note(t) }));
const CHECK = { notes: NOTES, missing: [], analysis: ANALYSIS, background: NOTES[2].note };
const FOUND = findEscalations(issue(), OPEN_TICKETS);   // SGA, centro 100497: SISUPAC-9211 e ITSMECOM-5804475
const form = (o = {}, saved = null, found = FOUND) => escalateForm({ issue: issue(o), dests: DESTINATIONS, found, check: CHECK, saved });
const reqs = (v, o) => requirementsHtml({ mode: 'escalate', ...v }, { issue: issue(o), dests: DESTINATIONS });
const steps = (html) => [...html.matchAll(/data-step-mark="\d"(?:(?! hidden)[^>])*><i>\d<\/i><span>([^<]+)/g)].map((m) => m[1]);   // en el orden de la barra

test('el asistente: el aspecto de Resolver, los pasos de cada flujo y sin texto de más', () => {
  const html = form();
  assert.match(html, /<form class="iss-act-form rv iss-esc" data-act-form="escalate" data-step="1"/);
  assert.match(html, /<h3>Escalar incidencia<\/h3><span class="rv-id">INC000027698079<\/span>/);
  // la decisión del principio (unir o nuevo) no es un paso: la barra no la lleva y empieza oculta
  assert.match(html, /<ol class="rv-steps" hidden>/);
  assert.deepEqual(steps(html), ['A quién', 'Segunda revisión', 'Motivo', 'Requisitos', 'Resumen']);
  assert.deepEqual([...html.matchAll(/data-step-mark="(\d)"[^>]*><i>(\d)<\/i>/g)].filter((m) => m[1] !== '6').map((m) => m[2]), ['1', '2', '3', '4', '5'], 'numerados del 1 al 5');
  assert.doesNotMatch(html, /data-step-mark="1"|aria-current/);
  assert.deepEqual(steps(form({ vendorTicket: 'SISUPAC-9211' })), ['Actualizar escalado']);   // al unir, solo el comentario
  assert.match(form({ vendorTicket: 'SISUPAC-9211' }), /data-step-mark="6" class="last"><i>1<\/i><span>Actualizar escalado/);
  assert.match(html, /<input type="hidden" name="mode" value="escalate" \/>/);
  // fuera: el desplegable de destinos, «Cómo se envía» y los textos de relleno
  assert.doesNotMatch(html, /data-pick|<select|Cómo se envía|Por SIGLO ·|Para que llegue bien|\(recomendado\)|Aún no se envía/);
});

test('al abrir por el paso 1, la búsqueda en Jira va dentro del modal: el logo de SIA latiendo y qué se busca', () => {
  const html = searchingHtml('/logo.png');
  assert.match(html, /^<div class="iss-esc-searching" role="status" aria-live="polite"><div class="iss-esc-search-box" data-loader>/);
  assert.match(html, /<i class="iss-esc-search-logo" aria-hidden="true" style="--logo: url\('\/logo\.png'\)"><\/i>/);
  assert.match(html, /<b>Buscando en Jira<\/b>\s*<small>Escalados abiertos parecidos a esta incidencia · solo lectura<\/small>/);
  assert.doesNotMatch(html, /rb-list|rb-icon|lab-btn/, 'sin botones: se busca sola');
  assert.doesNotMatch(searchingHtml(), /style=/);
});

test('al abrir: arriba el buscador de tickets de Jira y debajo las coincidencias, con por qué ha salido cada una', () => {
  const html = form();
  assert.match(html, /<section class="rv-step rv-step-one iss-esc-pick" data-rstep="1">\s*<div class="iss-esc-find">\s*<input type="radio" class="iss-sr" name="linked" value="other"[^>]*\/>\s*<i><svg[\s\S]*?<\/i>\s*<input name="linkedOther"[^>]*placeholder="Busca un ticket de Jira: PROYECTO-número o INC…" aria-label="Buscar un ticket de Jira"/, 'el buscador, lo primero');
  assert.match(html, /<\/div>\s*<div class="rv-cap"><b>Tickets que pueden tener similitud con esta incidencia<\/b><\/div>\s*<div class="rv-text iss-esc-scroll">\s*<fieldset class="iss-esc-open">/, 'debajo, las coincidencias');
  assert.deepEqual([...html.matchAll(/name="linked" value="([^"]+)"/g)].map((m) => m[1]), ['other', 'SISUPAC-9211', 'ITSMECOM-5804475']);
  assert.match(html, /5 issues esperando/);
  assert.match(html, /<span class="iss-esc-why"><small>Mismo centro · Resumen parecido<\/small><button type="button" class="rv-link" data-ticket-detail="SISUPAC-9211">Ver detalle<\/button><\/span>/);
  assert.doesNotMatch(html, /data-esc-ai|<h4>Antecedentes|INC000027778368/);   // la del otro centro no sale
  assert.doesNotMatch(html, /<b>Otro escalado<\/b>|data-esc-new/, 'ni la tarjeta de otro escalado ni un segundo botón');
  assert.match(form({}, null, []), /Ningún escalado del mismo problema/);
});

test('el detalle de un ticket sugerido, sin salir de SIA: volver al listado, sus datos, lo que dice y quién espera', () => {
  const o = OPEN_TICKETS[0];
  const html = ticketDetailHtml(o, DESTINATIONS);
  // una sola fila arriba: volver a la izquierda, el título en el centro y el ticket a la derecha
  assert.match(html, /^<header class="iss-esc-detail-h">\s*<button type="button" class="lab-btn iss-esc-detail-back" data-detail-back><svg[\s\S]*?<\/svg>Volver al listado<\/button>\s*<h3>Lentitud RFID en packing<\/h3>\s*<b class="iss-mono">SISUPAC-9211<\/b>\s*<\/header>/);
  assert.deepEqual([...html.matchAll(/<dt>([^<]+)<\/dt><dd>(.*?)<\/dd>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, '')]),
    [['Estado', 'En curso'], ['Prioridad', 'Muy importante'], ['Equipo', 'SISUPAC · SISU Packing'], ['Abierto', '27/10 09:12'], ['Último movimiento', '29/10 11:40'], ['Esperando', '5 incidencias']]);
  assert.match(html, /<h4>Último comentario<\/h4><p><small>Equipo SISUPAC · 29\/10 11:40<\/small>Identificado un bloqueo/);
  assert.equal((html.match(/<li><span class="iss-mono">INC\d{12}<\/span> · \d+<\/li>/g) || []).length, 5);
  assert.doesNotMatch(html, /Jira ↗|target="_blank"|Nuevo escalado/, 'sin salir a Jira ni el pie del asistente');
  assert.match(ticketDetailHtml({ ...OPEN_TICKETS[2], comment: null }, DESTINATIONS), /Aún sin comentarios\.<\/p>/);
  assert.match(ticketDetailHtml({ ...o, title: 'A <b>', description: 'x < y' }, DESTINATIONS), /<h3>A &lt;b&gt;<\/h3>[\s\S]*x &lt; y/);
  for (const t of OPEN_TICKETS) assert.equal(t.waiting.length, t.issues, `${t.ticket}: tantas esperando como dice`);
});

test('la búsqueda: en SGA por centro, en SISU por módulo; no sale de la nota [RECURRENCIA]', () => {
  assert.deepEqual(findEscalations({ center: '100537' }, OPEN_TICKETS).map((o) => o.ticket), ['INC000027778368']);
  assert.deepEqual(findEscalations({ center: '100999' }, OPEN_TICKETS), []);
  const sisu = findEscalations({ sisu: true, center: '100537', category: 'ECOM › EWMS › RFID' }, OPEN_TICKETS);
  assert.deepEqual(sisu.map((o) => [o.ticket, o.why.join(' · ')]), [['SISUPAC-9211', 'Mismo módulo · Resumen parecido']]);
});

test('actualizar escalado: el comentario para el escalado empieza escrito con lo nuevo y se puede retocar', () => {
  const html = form({ vendorTicket: 'SISUPAC-9211' });
  assert.match(html, /<section class="rv-step rv-step-one" data-rstep="6" hidden>\s*<div class="rv-cap"><b>Comentario para <span class="iss-mono" data-esc-feed-ticket><\/span><\/b><small class="iss-esc-from">Se añade al escalado y a Remedy<\/small>/);
  assert.match(html, /name="comment"[^>]*>Nueva incidencia relacionada: INC000027698079 \(centro 100497\)\.\n\nSituación inicial: No lee el túnel\n\nAnálisis: Timeouts/);
  assert.match(html, /data-meter="comment"/);
  assert.match(form({}, { mode: 'link', linked: 'ERA-4170', comment: 'Lo mío', step: 6 }), /name="comment"[^>]*>Lo mío</);
});

test('si la foto trae un ticket, se propone unirla a él, de la lista o como otro (TC-02)', () => {
  const values = (vendorTicket) => startValues({ issue: issue({ vendorTicket }), open: FOUND, check: CHECK, saved: null });
  assert.deepEqual([values('ITD: SISUPAC-9211').mode, values('ITD: SISUPAC-9211').linked], ['link', 'SISUPAC-9211']);
  assert.deepEqual([values('TEC: SGAMSRAP-8777').linked, values('TEC: SGAMSRAP-8777').linkedOther], ['other', 'SGAMSRAP-8777']);
  assert.equal(values('TEC: MOCA').mode, 'escalate');
  const html = form({ vendorTicket: 'ITD: SISUPAC-9211' });
  assert.match(html, /name="mode" value="link"/);
  assert.match(html, /name="linked" value="SISUPAC-9211" checked/);
  assert.match(linkedText('MOCA'), /no es una clave/);
  assert.match(linkedText('itd: era-4170'), /se guardará como <b>ERA-4170/);
});

test('paso 2: todos los destinos del catálogo (#185) en sus cajas, cada uno con su ayuda, y la ayuda de la IA', () => {
  const html = form({}, { mode: 'escalate', dest: 'returns' });
  // primero, lo del origen de la incidencia: en SGA, sus N3, los de ambas y los N2; luego, N3 SISU
  const boxes = (h) => [...h.matchAll(/<section class="iss-esc-group">\s*<h4>([^<]+)/g)].map((m) => m[1]);
  assert.deepEqual(boxes(html), ['N3 SGA', 'N3 Ambas (SGA y SISU)', 'N2 (ITSMECOM)', 'N3 SISU', 'Otros canales']);
  assert.deepEqual(boxes(form({ sisu: true }, { mode: 'escalate' })), ['N3 SISU', 'N3 Ambas (SGA y SISU)', 'N2 (ITSMECOM)', 'N3 SGA', 'Otros canales']);   // sin «Fuera del mapa»
  assert.equal((html.match(/name="dest" value=/g) || []).length, DESTINATIONS.length);   // solo los del catálogo
  assert.match(html, /<label class="iss-esc-seg"><input type="radio" class="iss-sr" name="dest" value="returns" checked \/><span>Soporte Returns<\/span><small class="iss-esc-reco-tag" data-reco-tag hidden>Recomendado<\/small><\/label>/);   // como el selector de idioma de Resolver
  // en N3 y N2 el grupo ya dice el nivel: el botón no lo repite; en «Otros canales», sí
  const names = (group) => [...html.split(`<h4>${group}</h4>`)[1].split('</section>')[0].matchAll(/<span>([^<]+)<\/span>/g)].map((m) => m[1]);
  // en las cajas del catálogo, solo el módulo (sin el proyecto de Jira); la ayuda, con el nombre entero
  assert.deepEqual(names('N3 SGA'), ['EWMS', 'MSR', 'MSS', 'EPAC', 'RCP', 'CAR', 'GLS', 'RFID Wh']);
  assert.deepEqual(names('N3 Ambas (SGA y SISU)'), ['ESHP', 'RFID túnel Inbound', 'RFID túnel CAR', 'Fleet Manager', 'IMMS', 'ERA']);
  assert.equal(names('N3 SISU').length, 13);
  assert.deepEqual(names('N3 SISU'), ['Inbound', 'Packing', 'Order Management', 'Order Tracking', 'Sorting', 'Arquitectura', 'Picking', 'Stock Core', 'Stock Gestión', 'Virtual Manager', 'Backstock', 'Performance', 'Plataforma/Contenedores']);   // sin «SISU»: la caja ya lo dice
  assert.match(html, /<span>Packing<\/span><small[^>]*>Recomendado<\/small><\/label><button type="button" class="iss-esc-info" data-dest-help="sisupac" aria-label="Qué cubre SISUPAC · SISU Packing"/);
  assert.deepEqual(names('N2 (ITSMECOM)'), ['Stock Solutions', 'EcomAftersales Orders &amp; Returns', 'Courier Support', 'Commitment', 'Delivery Transport', 'Experiencias', 'EcomFFM Data', 'Soporte Returns']);
  assert.deepEqual(names('Otros canales'), ['Maestros · N2', 'Teleco · N2', 'AS400 · N2', 'Operaciones/Implantaciones · N2']);
  // los del catálogo, con qué cubren; PLOUTBND y SGARFIDIN, dos destinos en el mismo proyecto
  assert.ok(DESTINATIONS.filter((d) => d.group).every((d) => d.opens === 'jira' && d.project && d.description));
  assert.deepEqual(DESTINATIONS.filter((d) => d.project === 'SGARFIDIN').map((d) => d.id), ['sgarfidin-inbound', 'sgarfidin-car']);
  assert.ok(DESTINATIONS.filter((d) => d.group === 'N2').every((d) => d.project === 'ITSMECOM'));
  assert.equal(withoutLevel('N2 Courier Support'), 'Courier Support');
  assert.match(html, /data-dest-help="sisupac" aria-label="Qué cubre SISUPAC · SISU Packing"/);   // la ayuda, con el nombre entero
  assert.doesNotMatch(html, /data-dest-help="other"/);
  assert.match(html, /data-esc-help>¿Dudas\? Pregúntale a la IA/);
  // el nombre del equipo de fuera del mapa, en la misma fila que su opción: su hueco está siempre
  assert.doesNotMatch(html, /value="other" \/><span>|fuera del mapa|destOther|iss-esc-otherbox/i, 'sin la opción de fuera del mapa');
});

test('paso 3: «Motivo del escalado» empieza con la nota [ANALISIS], con «Restaurar» y los archivos (TC-06)', () => {
  const html = form();
  assert.match(html, /<b>Motivo del escalado<\/b>/);
  // el editor de Resolver (fichas [imagenN]) con su campo oculto
  assert.match(html, /<div class="rv-ed" contenteditable="plaintext-only" id="iss-f-reason" data-ed="reason"[^>]*>Timeouts de 8 a 12 s en el túnel RFID<\/div><input type="hidden" name="reason" value="Timeouts de 8 a 12 s en el túnel RFID" \/>/);
  assert.match(form({}, { mode: 'escalate', reason: 'Ver [imagen1]', step: 3 }), /Ver <span class="rv-chip"[^>]*data-n="1">\[imagen1\]<\/span>/);
  assert.match(html, /data-restore-note data-original="Timeouts de 8 a 12 s en el túnel RFID" disabled>.*Se completó el 28\/10 10:30 por ANA/);
  assert.match(form({}, { mode: 'escalate', reason: 'Lo mío', step: 3 }), /class="rv-done changed" data-restore-note/);
  // debajo del motivo, los logs aportados, opcionales y de texto libre
  assert.doesNotMatch(html, /name="logs"[^>]*><\/textarea>\s*<\/label>\s*<\/div>\s*<aside/, 'los logs ya no van en el motivo');
  assert.doesNotMatch(html.split('data-rstep="3"')[1].split('data-rstep="4"')[0], /Logs aportados/);
  assert.match(html, /<aside class="rv-dock" data-esc-dock>\s*<p class="rv-dock-hint">Suelta aquí los archivos<\/p>/);   // el muelle de Resolver
  assert.match(html, /<input type="file" multiple data-esc-files \/>.*<span>Archivos<\/span><small>Pulsa, pega o arrastra<\/small>/);
  // las imágenes, con su miniatura y su [imagenN] para arrastrarla al texto; los demás, en lista
  const files = filesHtml([{ name: 'logs <1>.zip', size: 2048 }, { name: 'cap.png', size: 1024, n: 2, url: 'blob:x' }]);
  assert.match(files, /^<figure class="rv-img" draggable="true" data-img="2" title="cap\.png · 1 KB\. Arrástrala al texto para colocarla"><img src="blob:x" alt="" \/><figcaption>\[imagen2\]<\/figcaption><button type="button" class="rv-img-x" data-file-drop="1"/);
  assert.match(files, /<ul class="rv-extras"><li><span>logs &lt;1&gt;\.zip<\/span><small>2 KB<\/small><button type="button" class="rv-img-x" data-file-drop="0"/);
  assert.equal(filesHtml([]), '');
});

test('paso 4: la prioridad en tarjetas; en N3, la llamada, el artefacto y la versión; sin las casillas de antes (#172)', () => {
  const n3 = reqs({ dest: 'sisupac', jiraPriority: 'MEDIUM', artifact: 'HHT', version: '2.4.1' });
  assert.match(n3, /<h4>Prioridad del Jira<\/h4>/);
  assert.match(n3, /name="jiraPriority" value="BLOCKER" \/><b>Bloqueo<\/b><small>Bug repetitivo/);
  assert.match(n3, /name="jiraPriority" value="MEDIUM" checked \/><b>Importante<\/b><em>La de su criticidad<\/em>/);
  assert.deepEqual([...n3.matchAll(/<h4>(.*?)<\/h4>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')), ['Prioridad del Jira', '¿Requiere llamada a N3? Para llamadas a la guardia fuera de horario de oficina', 'Artefacto', 'Versión del módulo', 'Logs aportados (opcional)']);
  // la llamada y el artefacto, como los destinos del paso 2: un botón por opción
  assert.deepEqual([...n3.matchAll(/name="n3Call" value="(\w+)"/g)].map((m) => m[1]), ['yes', 'no']);
  assert.deepEqual([...n3.matchAll(/name="artifact" value="(\w+)"/g)].map((m) => m[1]), ['SRV', 'WS', 'HHT', 'GUI', 'APK']);
  assert.match(n3, /name="artifact" value="HHT" checked \/><span>HHT<\/span>/);
  assert.match(n3, /<input id="iss-f-version" name="version" value="2\.4\.1"/);
  // con «Sí», el asunto del chat N3 para copiarlo; sin él, oculto
  // sin el asunto del chat N3 para copiar: ni con «Sí»
  assert.match(reqs({ dest: 'sisupac', n3Call: 'yes' }), /name="n3Call" value="yes" checked/);
  assert.doesNotMatch(reqs({ dest: 'sisupac', n3Call: 'yes' }), /iss-esc-subject|Copiar asunto|N3 - &quot;/);
  assert.doesNotMatch(n3, /Formulario de SIGLO|data-min|name="mins"|Lo mínimo/, 'sin las casillas de antes (decisión del 20/11)');
  assert.match(n3, /<input type="hidden" name="sent"/);
  assert.match(reqs({ dest: 'sisupac' }, { priority: 'HIGH' }), /value="HIGH" checked \/><b>Muy importante<\/b><em>/);
  // los logs aportados, en Requisitos y opcionales, en todo destino con Jira; sin el aviso de Teams
  assert.match(reqs({ dest: 'sisupac', logs: 'ERROR <x>' }), /<section class="iss-field iss-esc-req iss-esc-logs"><h4><label for="iss-f-logs">Logs aportados<\/label> <i>\(opcional\)<\/i><\/h4>\s*<textarea class="rv-ed" id="iss-f-logs" name="logs"[^>]*>ERROR &lt;x&gt;<\/textarea>/);
  assert.match(reqs({ dest: 'returns' }), /name="logs"/);
  assert.match(reqs({ dest: 'operaciones', logs: 'L' }), /<input type="hidden" name="logs" value="L" \/>/);   // sin Jira: oculto, para no perderlo
  for (const p of ['HIGH', 'CRITICAL']) assert.doesNotMatch(reqs({ dest: 'sisupac', jiraPriority: p }), /Teams|data-esc-teams/);
  // N2: solo la prioridad; lo de N3 se guarda oculto, para no perderlo si se vuelve
  const n2 = reqs({ dest: 'returns', jiraPriority: 'HIGH', artifact: 'SRV' });
  assert.deepEqual([...n2.matchAll(/<h4>(.*?)<\/h4>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')), ['Prioridad del Jira', 'Logs aportados (opcional)']);
  assert.match(n2, /<input type="hidden" name="artifact" value="SRV" \/>/);
  const mail = reqs({ dest: 'operaciones', sent: 'Correo', jiraPriority: 'HIGH' });
  assert.match(mail, /<h4>¿Qué has enviado y por dónde\?<\/h4>\s*<textarea/);   // sin explicación: la pregunta basta
  assert.match(mail, /<textarea class="rv-ed iss-esc-sent" id="iss-f-sent" name="sent"[^>]*placeholder="Correo a las 10:12 con logs y captura">Correo</);
  assert.match(mail, /<input type="hidden" name="jiraPriority" value="HIGH" \/>/);
  assert.doesNotMatch(mail, /Prioridad del Jira|Artefacto|Has llamado/);
  assert.match(reqs({ dest: 'teleco' }), /No pide nada más/);
});

test('paso 5: como «Generar informe» de Resolver, SIA redacta el borrador y sale directamente, sin el listado intermedio', () => {
  const phases = (h) => [...h.matchAll(/<\/i>([^<]+)/g)].map((m) => m[1]);
  assert.deepEqual(phases(draftPhases(false)), ['Leyendo todo lo que has escrito', 'Formateando y mejorando el texto', 'Preparando el borrador del escalado']);
  assert.deepEqual(phases(draftPhases(true)), ['Leyendo todo lo que has escrito', 'Formateando y mejorando el texto', 'Unificando archivos', 'Preparando el borrador del escalado']);
  assert.doesNotMatch(form(), /data-esc-review|Lo que has escrito|data-summary|data-esc-preview|Ver el escalado/);
  assert.match(form(), /<section class="rv-step rv-step-one" data-rstep="5" hidden>[\s\S]*?data-esc-ticket hidden>[\s\S]*?<div class="ld" data-loader hidden>/, 'el borrador y el proceso, en el paso');
});

test('antes de escalar, el borrador del ticket, como el informe de Resolver: lo escrito, los logs y si lleva adjuntos; sin situación inicial, recurrencia ni antecedentes', () => {
  const t = ticketHtml({ mode: 'escalate', dest: 'sisupac', reason: 'Timeouts', logs: 'ERROR 504', jiraPriority: 'HIGH', n3Call: 'yes', artifact: 'SRV', version: '7.18' },
    { issue: issue({ text: 'No lee el túnel RFID' }), dests: DESTINATIONS, check: CHECK, files: [{ name: 'logs.zip', size: 4096 }] });
  assert.deepEqual([...t.matchAll(/<h5>([^<]+)<\/h5><p>([^<]*)<\/p>/g)].map((m) => [m[1], m[2]]), [
    ['Destino', 'SISUPAC · SISU Packing · Jira de SISUPAC'], ['Prioridad del Jira', 'Muy importante'], ['Título', 'INC000027698079 · No lee el túnel RFID'],
    ['Llamada a N3', 'Sí'], ['Artefacto', 'SRV'], ['Versión', '7.18'], ['Motivo del escalado', 'Timeouts'], ['Logs aportados', 'ERROR 504'],
    ['Análisis', ANALYSIS.text], ['Adjuntos', 'Sí (1): logs.zip'],
  ]);
  assert.doesNotMatch(t, /Situación inicial|Recurrencia|Antecedentes/);
  assert.match(ticketHtml({ mode: 'escalate', dest: 'sisupac', reason: 'x', n3Call: 'no', artifact: 'GUI', version: '3.1' }, { issue: issue(), dests: DESTINATIONS, check: CHECK }), /<h5>Llamada a N3<\/h5><p>No<\/p><h5>Artefacto<\/h5><p>GUI<\/p><h5>Versión<\/h5><p>3\.1<\/p>/);
  assert.match(t, /contenteditable="true"[^>]*aria-label="Borrador del escalado"/);   // se puede retocar, como en Resolver
  assert.match(t, /<div class="rv-rep-att"><i><svg[^]*?<\/svg><\/i><div><b>logs\.zip<\/b><small>Adjunto · 4 KB<\/small>/);
  const mail = ticketHtml({ mode: 'escalate', dest: 'operaciones', reason: 'x', sent: 'Correo de las 10:12' }, { issue: issue(), dests: DESTINATIONS, check: CHECK });
  assert.match(mail, /<h5>Destino<\/h5><p>Operaciones\/Implantaciones · N2 · sin herramienta<\/p>/);
  assert.match(mail, /<h5>Evidencia<\/h5><p>Correo de las 10:12<\/p>/);
  assert.match(mail, /<h5>Logs aportados<\/h5><p>Sin logs<\/p>[\s\S]*<h5>Adjuntos<\/h5><p>No<\/p>/);   // siempre se dice si hay logs y adjuntos
  assert.doesNotMatch(mail, /Prioridad del Jira|Llamada a N3|Artefacto|rv-rep-att/);
  assert.match(form(), /<b>Borrador del escalado<\/b><\/div>/);   // sin «revísalo» ni «retócalo»: el título basta
  assert.doesNotMatch(t, /Puedes retocar/);
  // el análisis no se repite si el motivo ya es la nota de análisis
  const same = ticketHtml({ mode: 'escalate', dest: 'sisupac', reason: ANALYSIS.text }, { issue: issue(), dests: DESTINATIONS, check: CHECK });
  assert.doesNotMatch(same, /<h5>Análisis<\/h5>/);
  assert.match(form(), /data-confirm-send hidden>Crear escalado</);   // como «Actualizar escalado» en el otro flujo
});

test('resuelta: se escala por la causa raíz y sigue Resuelta (TC-05)', () => {
  const html = form({ status: 'RESOLVED' });
  assert.match(html, /<h3>Escalar por la causa raíz<\/h3>/);
  assert.doesNotMatch(closePhases({ mode: 'escalate' }, true), /Pendiente/);
  assert.deepEqual([...closePhases({ mode: 'escalate' }, false).matchAll(/<\/i>([^<]+)/g)].map((m) => m[1]), ['Creando el escalado', 'Registrando en Remedy', 'Poniendo el nº de ticket de proveedor externo', 'Avisando al centro', 'Pasando a Pendiente (Acc. de proveedor externo)']);
  assert.deepEqual([...closePhases({ mode: 'link' }, false).matchAll(/<\/i>([^<]+)/g)].map((m) => m[1]), ['Comentando en el escalado', 'Registrando en Remedy', 'Poniendo el nº de ticket de proveedor externo', 'Pasando a Pendiente (Acc. de proveedor externo)']);
});

test('al acabar: el check de problema escalado y la clave del Jira para copiarla; de ejemplo hasta conectar Jira', () => {
  const sample = doneHtml({ ticket: 'SISUPAC-4821', sample: true }, 'SISUPAC · SISU Packing', 'escalate', false);
  assert.match(sample, /^<i class="iss-esc-done-ok" aria-hidden="true">✓<\/i>\s*<h4>Problema escalado<\/h4>\s*<p>A SISUPAC · SISU Packing · Registrado en Remedy/);
  assert.match(sample, /<span>Jira<\/span><code>SISUPAC-4821<\/code><button type="button" class="lab-btn" data-copy="SISUPAC-4821">Copiar<\/button>/);
  assert.match(sample, /De ejemplo hasta conectar Jira/);
  assert.doesNotMatch(sample, /Teams/);   // sin mensaje para Teams, no sale
  const linked = doneHtml({ ticket: 'SISUPAC-9211', sample: false }, 'SISUPAC-9211', 'link', false);
  assert.match(linked, /<h4>Escalado actualizado<\/h4>/);
  assert.match(linked, /<span>Jira<\/span><code>SISUPAC-9211/);
  assert.doesNotMatch(linked, /De ejemplo/);
  assert.match(doneHtml({ ticket: 'INC000000000000', sample: true }, 'Maestros · N2', 'escalate', false), /<span>Escalado<\/span><code>INC000000000000/);
  assert.doesNotMatch(doneHtml(null, 'Operaciones', 'escalate', false), /iss-esc-ticket/);   // por correo: sin clave que copiar
  assert.match(doneHtml(null, 'X', 'escalate', true), /Sigue Resuelta/);
  // problema de SISU urgente: el mensaje para el canal de Incidencias, con «Teams» enlazado y para copiarlo
  const teams = doneHtml({ ticket: 'SISUPAC-4821', sample: true }, 'SISUPAC · SISU Packing', 'escalate', false, 'P1 - SISUPAC-4821 - INC1 - No lee <RFID>');
  assert.match(teams, /<p>Repórtalo por <a href="https:\/\/teams\.microsoft\.com\/l\/channel\/[^"]+Incidencias\?groupId=[^"]+" target="_blank" rel="noopener">Teams<\/a> como:<\/p><div class="iss-esc-ticket"><code>P1 - SISUPAC-4821 - INC1 - No lee &lt;RFID&gt;<\/code><button type="button" class="lab-btn" data-copy="P1 - SISUPAC-4821 - INC1 - No lee &lt;RFID&gt;">Copiar<\/button>/);
  assert.match(form(), /data-esc-close hidden>Cerrar</);
});

test('lo que se dejó escrito vuelve al abrir, tal cual', () => {
  const html = form({}, { at: '2026-10-28T14:20:00.000Z', mode: 'escalate', dest: 'returns', reason: 'Lo mío', step: 3 });
  assert.match(html, /name="dest" value="returns" checked/);
  assert.match(html, /data-ed="reason"[^>]*>Lo mío<\/div>/);
  assert.match(html, /Borrador guardado \d\d\/10 \d\d:20/);
});

test('sin las notas del método, el mismo aviso que Resolver, con su título y su botón (TC-07, TC-08)', () => {
  const check = { notes: [{ key: 'initial', label: 'Situación inicial', note: { at: '2026-10-28 10:00', who: 'ANA' } }, { key: 'analysis', label: 'Análisis', note: null }, { key: 'major', label: '¿Es mayor incidente?', note: null }], missing: ['Análisis', '¿Es mayor incidente?'] };
  const html = resolveBlocked('INC1', check, { title: 'Aún no se puede escalar', chat: 'data-escalate-chat' });
  assert.match(html, /<h3 id="rb-title">Aún no se puede escalar<\/h3>/);
  assert.match(html, /<li class="no">.*<span>Análisis<\/span><small>Falta<\/small>/);
  assert.match(html, /<span>¿Es mayor incidente\?<\/span><small>Falta/);
  assert.match(html, /data-escalate-chat>Completar con ayuda de la IA/);
  assert.match(resolveBlocked('INC1', { notes: [], missing: [] }), /Aún no se puede resolver[\s\S]*data-resolve-chat>/);   // Resolver, como estaba
});

test('las coincidencias de Jira: sin incidencias esperando no se dice; el equipo, del catálogo o el de Jira; y si Jira falla', () => {
  const t = { ticket: 'SISUARCH-825', project: 'SISUARCH', dest: 'sisuarch', team: '', title: '100814 High TALLER REOP JAPON - SKU incorrecto SISU', state: 'Backlog', since: '2026-11-20 10:15', issues: 0, why: ['Mismo centro'] };
  const html = foundListHtml([t, { ...t, ticket: 'ITSMECOM-1', project: 'ITSMECOM', dest: '', team: 'jsdotro' }], {}, DESTINATIONS);
  assert.match(html, /<b class="iss-mono">SISUARCH-825<\/b> · SISUARCH · SISU Arquitectura<\/span><small>100814 High TALLER REOP JAPON - SKU incorrecto SISU · Backlog · abierto el 20\/11 10:15<\/small>/);
  assert.match(html, /<b class="iss-mono">ITSMECOM-1<\/b> · jsdotro<\/span>/);
  assert.doesNotMatch(html, /esperando/);
  assert.match(foundListHtml([], {}, DESTINATIONS), /Ningún escalado del mismo problema/);
  assert.match(foundListHtml([], {}, DESTINATIONS, 'No se llega a Jira: comprueba la VPN.'), /<p class="iss-esc-none">No se han podido buscar escalados parecidos\. No se llega a Jira: comprueba la VPN\.<\/p>/);
});

test('paso 2: lo que recomienda SIA va en el propio botón, «Recomendado» en verde, con el porqué al pasar por encima', () => {
  // sin recomendación, el «Recomendado» de cada botón, oculto; sin cuadro aparte
  const plain = form({}, { mode: 'escalate' });
  assert.match(plain, /<span>Backstock<\/span><small class="iss-esc-reco-tag" data-reco-tag hidden>Recomendado<\/small><\/label>/);
  assert.doesNotMatch(plain, /SIA recomienda|data-esc-reco>|iss-esc-recos/);
  assert.doesNotMatch(plain.split('value="other"')[1].split('</label>')[0], /Recomendado/, 'fuera del mapa, nunca');
  const reco = escalateForm({ issue: issue({ sisu: true, category: 'TALLER › DEVOLUCION PRODUCTO › SISU Backstock', notes: 'Lentitud backstock' }), dests: DESTINATIONS, found: [], check: CHECK, saved: { mode: 'escalate' } });
  assert.match(reco, /value="sisubckstk" \/><span>Backstock<\/span><small class="iss-esc-reco-tag" data-reco-tag title="Es su módulo: SISU Backstock · Cubre «backstock»">Recomendado<\/small>/);
  assert.equal((reco.match(/data-reco-tag title=/g) || []).length, 1);
});

test('requisitos: con «Sí» a la llamada a N3, los pasos (MoninBot en SISU, el teléfono de la guardia en SGA); con «No», ocultos', () => {
  const yes = reqs({ dest: 'sisupac', n3Call: 'yes' });
  assert.match(yes, /<ol class="iss-esc-callsteps" data-n3-steps><li><span>Ejecuta en MoninBot el comando<\/span><code>create alert<\/code><\/li><li><span>Alerta al equipo SISU Packing con su tag de escalado<\/span><code>Sisu_Packing<\/code><\/li><\/ol>/);
  assert.doesNotMatch(yes.split('data-n3-steps')[1].split('</ol>')[0], /Copiar|data-copy/);
  assert.match(reqs({ dest: 'sisupac', n3Call: 'no' }), /data-n3-steps hidden>/);
  assert.match(reqs({ dest: 'sisupac' }), /data-n3-steps hidden>/);
  assert.match(reqs({ dest: 'sgaewmsap', n3Call: 'yes' }), /<ol class="iss-esc-callsteps" data-n3-steps><li><span>Llama a la guardia N3 de EWMS<\/span><code>619 384 372<\/code><\/li><\/ol>/);
  assert.doesNotMatch(reqs({ dest: 'returns', n3Call: 'yes' }), /data-n3-steps/);   // N2
});

test('Maestros: el aviso con lo que hay que hacer, el enlace al formulario y cómo irá el ticket; al acabar, el ticket de proveedor', () => {
  const m = DESTINATIONS.find((d) => d.id === 'maestros');
  const html = formDialogHtml(m);
  assert.match(html, /<li>Crea el escalado en Remedy con el <a href="https:\/\/apps\.inditex\.com\/iopsupport\/web\/catalog\/helix\/13711" target="_blank" rel="noopener">formulario de IOP Support ↗<\/a>\.<\/li>/);
  assert.match(html, /irá en el nº de ticket de proveedor externo como <code>ITS: MAE: INC…<\/code>/);
  // Teleco: también con el Remedy creado, sin formulario
  assert.match(formDialogHtml(DESTINATIONS.find((d) => d.id === 'teleco')), /<li>Crea el escalado a Teleco · N2 en Remedy\.<\/li>[\s\S]*<code>teleco: INC…<\/code>/);
  assert.doesNotMatch(html, /iss-esc-formerr/);
  assert.match(formDialogHtml(m, 'Tiene que ser una incidencia de Remedy: INC y 12 dígitos.'), /<p class="iss-esc-formerr">Tiene que ser una incidencia de Remedy/);
  assert.match(doneHtml({ ticket: 'INC000027778368', sample: false }, 'Maestros · N2', 'escalate', false), /<span>Escalado<\/span><code>INC000027778368<\/code>/);
  assert.match(form(), /<input type="hidden" name="formTicket" value="" \/>/);
});

test('al acabar, en SGA y Ambas críticas o muy importantes: el nombre del grupo de escalado para copiarlo y quién va', () => {
  const html = doneHtml({ ticket: 'WOSPAC-1234', sample: true }, 'WOSPAC · EPAC', 'escalate', false, null, { name: 'N3 - EPAC - WOSPAC-1234 - INC1', people: ['José Manuel Ferro Gorís', 'Rubén Muiño'] });
  assert.match(html, /<div class="iss-esc-group-rule"><p><b>Crea el grupo de escalado en Teams<\/b>, por su prioridad, con este nombre:<\/p>\s*<div class="iss-esc-ticket"><code>N3 - EPAC - WOSPAC-1234 - INC1<\/code><button type="button" class="lab-btn" data-copy="N3 - EPAC - WOSPAC-1234 - INC1">Copiar<\/button><\/div>\s*<p>Y, como mínimo, con:<\/p><ul><li>José Manuel Ferro Gorís<\/li><li>Rubén Muiño<\/li><\/ul>/);
  assert.doesNotMatch(doneHtml({ ticket: 'WOSPAC-1234', sample: true }, 'X', 'escalate', false), /iss-esc-group-rule/);
});

test('las coincidencias se desplazan; la recomendada por SIA lleva «Recomendado», con el porqué al pasar por encima', () => {
  const t = { ticket: 'SISUARCH-1', project: 'SISUARCH', dest: 'sisuarch', title: 'x', since: '2026-11-20 10:15', issues: 0, why: ['Mismo centro', 'Resumen parecido (rfid)'] };
  const html = foundListHtml([t, { ...t, ticket: 'SISUARCH-2', why: ['Mismo centro'] }], {}, DESTINATIONS);
  assert.match(html, /SISUARCH-1<\/b> · SISUARCH · SISU Arquitectura <small class="iss-esc-reco-tag" title="Mismo centro · Resumen parecido \(rfid\)">Recomendado<\/small><\/span>/);
  assert.equal((html.match(/Recomendado/g) || []).length, 1);
  assert.doesNotMatch(foundListHtml([{ ...t, why: ['Mismo centro'] }], {}, DESTINATIONS), /Recomendado/);
});

test('segunda revisión: lo abierto en Jira en el proyecto, para mirarlo y unirse a uno, con su detalle; y si no hay nada o Jira falla', () => {
  const d = DESTINATIONS.find((x) => x.id === 'sisubckstk'), scope = { project: 'SISUBCKSTK', team: '' };
  const t = { ticket: 'SISUBCKSTK-2597', state: 'Backlog', priority: 'B (Importante)', title: 'INC1 - 101037 Medium ALMACEN REOP', since: '2026-11-28 10:00', moved: '2026-12-01 09:00', issues: 1 };
  const html = reviewListHtml({ state: 'done', tickets: [t], dest: d, scope });
  assert.match(html, /<label class="iss-esc-card iss-esc-review-item"><input type="radio" class="iss-sr" name="linked" value="SISUBCKSTK-2597" \/><span><b class="iss-mono">SISUBCKSTK-2597<\/b> · Backlog · B \(Importante\)<\/span>/);
  // se elige como en el paso 1 (el mismo campo): para unir la incidencia a ella
  assert.match(reviewListHtml({ state: 'done', tickets: [t], dest: d, scope, linked: 'SISUBCKSTK-2597' }), /name="linked" value="SISUBCKSTK-2597" checked \/>/);
  assert.match(html, /INC1 - 101037 Medium ALMACEN REOP · 1 issue esperando · abierto el 28\/11 10:00/);
  assert.match(html, /data-ticket-detail="SISUBCKSTK-2597">Ver detalle/);
  assert.equal(reviewScopeText(d, scope), 'SISUBCKSTK · todos los centros');
  assert.equal(reviewScopeText(DESTINATIONS.find((x) => x.id === 'returns'), { project: 'ITSMECOM', team: 'jsdsoportereturns' }), 'ITSMECOM · N2 Soporte Returns · todos los centros');
  assert.match(reviewListHtml({ state: 'done', tickets: [], dest: d, scope }), /No hay nada abierto en SISUBCKSTK · todos los centros\./);
  assert.match(reviewListHtml({ state: 'loading', dest: d, scope }), /Buscando en Jira lo abierto en el proyecto…/);
  assert.match(reviewListHtml({ state: 'error', error: 'Sin VPN.', dest: d, scope }), /No se ha podido consultar Jira\. Sin VPN\./);
  assert.match(reviewListHtml({ dest: null, scope: null }), /Este destino no abre Jira/);
  assert.match(form(), /<section class="rv-step rv-step-one" data-rstep="7" hidden>[\s\S]*?data-esc-revision>/);
});

test('la confirmación: solo el Jira y lo de Teams, sin el grupo de la llamada a N3 ni lo de Remedy', () => {
  const html = doneHtml({ ticket: 'SISUPAC-1234', sample: true }, 'SISUPAC · SISU Packing', 'escalate', false, 'P1 - SISUPAC-1234 - INC1 - x');
  assert.match(html, /<span>Jira<\/span><code>SISUPAC-1234<\/code>/);
  assert.match(html, /Repórtalo por <a[^>]*>Teams<\/a> como:/);
  assert.doesNotMatch(html, /Crear grupo de la llamada a N3|En Remedy|ticket de proveedor externo/);
});
