// Escalar, por pasos y uno solo a la vista, con el aspecto de Resolver (las clases rv-*):
// 1) al abrir, unir a un ticket (se actualiza ese escalado con un comentario y acaba ahí) o un nuevo
// escalado por los demás; 2) a quién, del catálogo; 3) el motivo, que empieza con la nota [ANALISIS]
// de Remedy, con sus archivos; 4) lo que pide el destino (prioridad del Jira; en N3, la llamada, el
// artefacto y la versión; en todo Jira, los logs aportados, opcionales; sin herramienta, la evidencia); y 5) el resumen: como «Generar informe» de Resolver, SIA lo redacta y queda el borrador.
// Al acabar se queda con el escalado a la vista. No se pasa de paso sin lo obligatorio (escalate.js).
// Sin las notas del método no se abre: el mismo aviso que Resolver (resolveBlocked). La vista
// (escalate-view.js) vuelve a pintar lo que depende de lo escrito: requirementsHtml, linkedText,
// filesHtml y doneHtml.
import { esc } from '../ui/html.js';
import { BACK_ARROW } from '../ui/wizard.js';
import { loaderHtml, phasesHtml } from '../ui/loader.js';
import { when } from './format.js';
import { ticketCheck, JIRA_PRIORITIES, jiraPriority, opensTicket, destOf, isN3, ARTIFACTS, N3_CALL, n3CallSteps, n3CallLabel, recommendDests, recommendTicket, TEAMS_INCIDENTS, PENDING_REASON, priorityLabel, feedComment, STEPS, LAST, FEED, REVIEW, FLOWS } from './escalate.js';
import { doneMark, noteMeter, localShort, issueRef } from './resolve-form.js';
import { toHtml, imageTag } from './tag-editor.js';

// Las cajas de «A quién» (#185): [título, quién va, si el título ya dice el nivel]: entonces el botón no
// lo repite. Primero, lo del origen de la incidencia (SISU o SGA): sus N3, los de ambas y los N2; después,
// los N3 del otro origen y, al final, lo que no tiene caja («Otros canales»).
const TITLES = { 'N3 SGA': 'N3 SGA', 'N3 Ambas': 'N3 Ambas (SGA y SISU)', 'N3 SISU': 'N3 SISU', N2: 'N2 (ITSMECOM)' };
export const boxOrder = (issue) => (issue?.sisu ? ['N3 SISU', 'N3 Ambas', 'N2', 'N3 SGA'] : ['N3 SGA', 'N3 Ambas', 'N2', 'N3 SISU']);
const groupsOf = (issue) => [
  ...boxOrder(issue).map((group) => [TITLES[group], (d) => d.group === group, true]),
  ['Otros canales', (d) => !(d.group in TITLES), false],
];
// «SISUPAC · N3 SISU» → «SISUPAC · SISU»; «N2 Courier Support» → «Courier Support»; «ERA · N3» → «ERA».
export const withoutLevel = (name) => name.replace(/\bN[23]\b\s*/g, '').replace(/\s*·\s*$/, '').trim();
// En las cajas del catálogo, el botón lleva solo el módulo, sin el proyecto de Jira («SISUPAC · SISU
// Packing» → «SISU Packing»); el nombre entero sigue en la ayuda y en el borrador.
// En la caja N3 SISU, sin «SISU» delante: la caja ya lo dice («SISU Packing» → «Packing»).
export const buttonName = (name, group = '') => { const n = withoutLevel(name).split(' · ').pop(); return group === 'N3 SISU' ? n.replace(/^SISU\s+/i, '') : n; };

// «Otro escalado», comprobado al teclear.
export const linkedText = (raw) => {
  const t = ticketCheck(raw);
  return t.state === 'empty' ? '' : t.state === 'bad' ? `<small class="bad">«${esc(t.bad)}» no es una clave: PROYECTO-número o INC y 12 dígitos.</small>`
    : t.state === 'many' ? `<small class="bad">Hay ${t.tickets.length} claves: escribe solo una.</small>`
    : `<small class="ok">Correcto${t.changed ? `: se guardará como <b>${esc(t.value)}</b>` : ''}.</small>`;
};

// Lo que se abre con el asistente: lo que dejó el borrador o, si no hay, lo que toca. Si la foto
// ya trae un ticket, se propone unirla a él; el motivo empieza con la nota de análisis y el
// comentario para actualizar el escalado, con lo nuevo de esta incidencia.
export const startValues = ({ issue, open, check, saved }) => {
  if (saved) return { ...saved, comment: saved.comment || feedComment(issue, check) };
  const known = ticketCheck(issue.vendorTicket);
  const fromPhoto = known.state === 'ok' ? known.value : '';
  const listed = open.some((o) => o.ticket === fromPhoto);
  return { mode: fromPhoto ? 'link' : 'escalate', jiraPriority: jiraPriority(issue.priority), reason: check.analysis?.text ?? '', comment: feedComment(issue, check),
    ...(fromPhoto ? (listed ? { linked: fromPhoto } : { linked: 'other', linkedOther: fromPhoto }) : {}) };
};

// Al abrir por el paso 1, con las notas del método completas: el modal ya abierto y, en su cuerpo,
// antes que nada, la búsqueda de escalados del mismo problema (de momento, de prueba) con el cargador
// común: solo su título y el giro, sin fases (es un proceso interno; los criterios, findEscalations).
// Al acabar entran los pasos (escalate-view.js).
// Con el logo de SIA latiendo (logo: su URL, la pasa la vista) y dónde se busca: en Jira, solo leyendo.
export const searchingHtml = (logo = '') => `<div class="iss-esc-searching" role="status" aria-live="polite"><div class="iss-esc-search-box" data-loader>
          <i class="iss-esc-search-logo" aria-hidden="true"${logo ? ` style="--logo: url('${esc(logo)}')"` : ''}></i>
          <b>Buscando en Jira</b>
          <small>Escalados abiertos parecidos a esta incidencia · solo lectura</small>
        </div></div>`;

// El equipo de un escalado: su destino del catálogo o, si no está en él, su Equipo Asignado o su proyecto.
const teamOf = (o, dests) => dests.find((d) => d.id === o.dest)?.name || o.team || o.project || '';
// Paso 1: una coincidencia (los escalados parecidos de Jira, jira-similar.js en el bridge): el escalado, por qué ha
// salido y abrirlo para comparar. Las incidencias que esperan, solo si hay alguna.
// reco: el que recomienda SIA (recommendTicket), con «Recomendado» como en «A quién».
const foundCard = (o, v, dests, reco = null) => card('linked', o.ticket, v.linked === o.ticket,
  `<span><b class="iss-mono">${esc(o.ticket)}</b> · ${esc(teamOf(o, dests))}${reco?.ticket === o.ticket ? ` <small class="iss-esc-reco-tag" title="${esc(reco.reasons.join(' · '))}">Recomendado</small>` : ''}</span><small>${esc(o.title)}${o.issues ? ` · ${o.issues} ${o.issues === 1 ? 'issue' : 'issues'} esperando` : ''}${o.state ? ` · ${esc(o.state)}` : ''} · abierto el ${when(o.since)}</small>
              <span class="iss-esc-why"><small>${o.why.map(esc).join(' · ')}</small><button type="button" class="rv-link" data-ticket-detail="${esc(o.ticket)}">Ver detalle</button></span>`);

// El detalle de un ticket sugerido, sin salir de SIA: ocupa todo el modal, sin su título, sus pasos
// ni su pie; solo «Volver al listado» arriba (escalate-view.js). Con lo que trae Jira (solo lectura) y el destino
// del catálogo (escalate-catalog.js).
const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
// Arriba, una sola fila: «Volver al listado» a la izquierda, el título centrado y el ticket a la derecha.
// close: fuera de Escalar (el seguimiento de la mesa), «Cerrar» en lugar de «Volver al listado».
export const ticketDetailHtml = (o, dests, { close = false } = {}) => `<header class="iss-esc-detail-h">
      <button type="button" class="lab-btn iss-esc-detail-back" data-detail-back>${close ? 'Cerrar' : `${BACK_ARROW}Volver al listado`}</button>
      <h3>${esc(o.title)}</h3>
      <b class="iss-mono">${esc(o.ticket)}</b>
    </header>
    <dl class="iss-esc-facts">
      ${fact('Estado', `<span class="iss-esc-state">${esc(o.state || '—')}</span>`)}
      ${fact('Prioridad', esc(o.priority ? priorityLabel(o.priority) : '—'))}
      ${fact('Equipo', esc(teamOf(o, dests) || '—'))}
      ${fact('Abierto', o.since ? when(o.since) : '—')}
      ${fact('Último movimiento', o.moved ? when(o.moved) : '—')}
      ${fact('Esperando', `${o.issues} ${o.issues === 1 ? 'incidencia' : 'incidencias'}`)}
    </dl>
    ${o.description ? `<section class="iss-esc-detail-sec"><h4>Descripción</h4><p>${esc(o.description)}</p></section>` : ''}
    <section class="iss-esc-detail-sec"><h4>Último comentario</h4>${o.comment ? `<p><small>${esc(o.comment.by)} · ${when(o.comment.at)}</small>${esc(o.comment.text)}</p>` : '<p class="iss-esc-none-text">Aún sin comentarios.</p>'}</section>
    ${o.waiting?.length ? `<section class="iss-esc-detail-sec"><h4>Incidencias esperando</h4><ul class="iss-esc-waiting">${o.waiting.map((w) => `<li><span class="iss-mono">${esc(w.id)}</span> · ${esc(w.center)}</li>`).join('')}</ul></section>` : ''}`;

// La lista de coincidencias del paso 1: las tarjetas o, sin ninguna, por qué (error: lo que ha dicho Jira).
export const foundListHtml = (found, v, dests, error = '') => (error ? `<p class="iss-esc-none">No se han podido buscar escalados parecidos. ${esc(error)}</p>`
  : found.length ? found.map((o, _, all) => foundCard(o, v, dests, recommendTicket(all))).join('') : '<p class="iss-esc-none">Ningún escalado del mismo problema</p>');

// Una opción que se elige pulsando la tarjeta entera; el radio no se ve.
const card = (name, value, checked, body, cls = '') => `<label class="iss-esc-card${cls}"><input type="radio" class="iss-sr" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''} />${body}</label>`;
const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>';

// Paso 2: los destinos del catálogo por cajas, como el selector de idioma de Resolver: un botón por
// destino, el elegido en negro. Cada uno con su ayuda: qué cubre, según el catálogo.
// recos: los que recomienda SIA (recommendDests), con «Recomendado» en verde en su propio botón y el porqué al
// pasar por encima; la vista lo repinta al llegar los escalados parecidos de Jira (escalate-view.js).
export const recoTag = (r) => `<small class="iss-esc-reco-tag" data-reco-tag${r ? ` title="${esc(r.reasons.join(' · '))}"` : ' hidden'}>Recomendado</small>`;
const destCards = (dests, v, issue, recos = []) => groupsOf(issue).map(([label, test, plain]) => [label, dests.filter(test), plain]).filter(([, list]) => list.length).map(([label, list, plain]) => `<section class="iss-esc-group">
            <h4>${label}</h4>
            <div class="iss-esc-dests">${list.map((d) => `<div class="iss-esc-dest"><label class="iss-esc-seg"><input type="radio" class="iss-sr" name="dest" value="${esc(d.id)}"${v.dest === d.id ? ' checked' : ''} /><span>${esc(plain ? buttonName(d.name, d.group) : d.name)}</span>${recoTag(recos.find((r) => r.id === d.id))}</label><button type="button" class="iss-esc-info" data-dest-help="${esc(d.id)}" aria-label="Qué cubre ${esc(d.name)}" title="Qué cubre">${INFO}</button></div>`).join('')}</div>
          </section>`).join('');

// Una opción corta (Sí/No, el artefacto), como los destinos del paso 2: botones pegados y el elegido en negro.
const segs = (name, options, value) => `<div class="iss-esc-dests iss-esc-segs" data-esc-segs="${name}">${options.map(({ id, label }) => `<div class="iss-esc-dest"><label class="iss-esc-seg"><input type="radio" class="iss-sr" name="${name}" value="${esc(id)}"${value === id ? ' checked' : ''} /><span>${esc(label)}</span></label></div>`).join('')}</div>`;
// hint: una aclaración al lado del título, en gris (como «(opcional)»)
const req = (title, body, { optional = false, hint = '', attrs = '' } = {}) => `<section class="iss-esc-req"${attrs}><h4>${title}${optional ? ' <i>(opcional)</i>' : ''}${hint ? ` <i>${esc(hint)}</i>` : ''}</h4>
          ${body}
        </section>`;

// Con «Sí» a la llamada a N3, los pasos a seguir (n3CallSteps), numerados y con el comando y el tag destacados.
// Van a la derecha del Sí/No, siempre en el paso, y se enseñan u ocultan al cambiar la respuesta (escalate-view.js)
// sin que cambie el alto del paso: ocultos, guardan su sitio.
const callSteps = (steps, on) => (!steps ? '' : `<ol class="iss-esc-callsteps" data-n3-steps${on ? '' : ' hidden'}>${steps.map((s) => `<li><span>${esc(s.text)}</span>${s.copy
  ? `<code>${esc(s.copy)}</code>` : ''}</li>`).join('')}</ol>`);

// Paso 4: lo que pide el destino (#172, campos de la #185). En todo Jira, la prioridad, en tarjetas
// con su explicación aparte y marcada la de su criticidad; en los N3, además, si se ha llamado a N3
// (Sí/No; con «Sí», al acabar, crear el grupo), el artefacto y la versión del módulo, todo obligatorio. Sin herramienta,
// la evidencia. Lo que no le toca va oculto, para no perderlo si se cambia de destino.
export const requirementsHtml = (v, { issue, dests }) => {
  const dest = destOf(v, dests), due = jiraPriority(issue.priority), n3 = isN3(dest);
  const prio = v.jiraPriority || due;
  const parts = [
    dest?.opens === 'jira' && req('Prioridad del Jira', `<div class="iss-esc-prios">${JIRA_PRIORITIES.map((p) => card('jiraPriority', p.id, prio === p.id, `<b>${p.label}</b>${p.id === due ? '<em>La de su criticidad</em>' : ''}<small>${p.when}</small>`)).join('')}</div>`, { attrs: ' data-esc-req="jiraPriority"' }),
    n3 && req('¿Requiere llamada a N3?', `<div class="iss-esc-callrow">${segs('n3Call', N3_CALL, v.n3Call)}${callSteps(n3CallSteps(dest), v.n3Call === 'yes')}</div>`, { hint: 'Para llamadas a la guardia fuera de horario de oficina', attrs: ' data-esc-req="n3Call"' }),
    // el artefacto y su versión, en una sola fila
    n3 && `<div class="iss-esc-req-row">${req('Artefacto', segs('artifact', ARTIFACTS.map((a) => ({ id: a, label: a })), v.artifact), { attrs: ' data-esc-req="artifact"' })}<section class="iss-field iss-esc-req"><h4><label for="iss-f-version">Versión del módulo</label></h4>
          <input id="iss-f-version" name="version" value="${esc(v.version || '')}" placeholder="La del módulo afectado" autocomplete="off" spellcheck="false" />
        </section></div>`,
    dest?.opens === 'jira' && `<section class="iss-field iss-esc-req iss-esc-logs"><h4><label for="iss-f-logs">Logs aportados</label> <i>(opcional)</i></h4>
          <textarea class="rv-ed" id="iss-f-logs" name="logs" placeholder="Pega aquí los logs o di dónde están">${esc(v.logs || '')}</textarea>
        </section>`,
    !opensTicket(dest) && `<section class="iss-field iss-esc-req"><h4>¿Qué has enviado y por dónde?</h4>
          <textarea class="rv-ed iss-esc-sent" id="iss-f-sent" name="sent" aria-label="Qué has enviado y por dónde" placeholder="Correo a las 10:12 con logs y captura">${esc(v.sent || '')}</textarea>
        </section>`,
  ].filter(Boolean);
  const keep = (name, on) => (on ? '' : `<input type="hidden" name="${name}" value="${esc(v[name] || '')}" />`);
  return `${parts.join('') || '<p class="iss-esc-none">No pide nada más.</p>'}
        ${keep('jiraPriority', dest?.opens === 'jira')}${keep('n3Call', n3)}${keep('artifact', n3)}${keep('version', n3)}${keep('logs', dest?.opens === 'jira')}${keep('sent', !opensTicket(dest))}`;
};

// Los archivos del motivo (de momento solo se listan, como «Otros archivos» de Resolver: no salen de SIA).
// La segunda revisión: lo abierto ahora en Jira en el proyecto elegido, de todos los centros, para mirarlo antes de
// seguir y, como en las coincidencias, elegir uno para unir la incidencia a él (con «Ver detalle»). state: loading |
// error | done; scope: reviewScope; linked: el ticket elegido (el mismo campo que el paso 1).
export const reviewScopeText = (dest, scope) => (!scope ? '' : `${dest.project}${scope.team ? ` · ${dest.name}` : ''} · todos los centros`);
const reviewItem = (o, linked) => card('linked', o.ticket, linked === o.ticket, `<span><b class="iss-mono">${esc(o.ticket)}</b>${o.state ? ` · ${esc(o.state)}` : ''}${o.priority ? ` · ${esc(o.priority)}` : ''}</span>
              <small>${esc(o.title)}${o.issues ? ` · ${o.issues} ${o.issues === 1 ? 'issue' : 'issues'} esperando` : ''} · abierto el ${when(o.since)}</small>
              <span class="iss-esc-why"><small>Último movimiento: ${o.moved ? when(o.moved) : '—'}</small><button type="button" class="rv-link" data-ticket-detail="${esc(o.ticket)}">Ver detalle</button></span>`, ' iss-esc-review-item');
export const reviewListHtml = ({ state, tickets = [], error = '', dest, scope, linked = '' }) => {
  if (!scope) return '<p class="iss-esc-none">Este destino no abre Jira: no hay nada que revisar.</p>';
  if (state === 'loading') return '<p class="iss-esc-none">Buscando en Jira lo abierto en el proyecto…</p>';
  if (state === 'error') return `<p class="iss-esc-none">No se ha podido consultar Jira. ${esc(error)}</p>`;
  return tickets.length ? tickets.map((o) => reviewItem(o, linked)).join('') : `<p class="iss-esc-none">No hay nada abierto en ${esc(reviewScopeText(dest, scope))}.</p>`;
};

// Las imágenes, como en Resolver: su miniatura con su [imagenN], que se arrastra al texto para
// colocarla (chip-drag.js); los demás archivos, en lista. files: [{ name, size, n?, url? }] (n y url, solo las imágenes).
export const filesHtml = (files) => {
  const drop = (x, i) => `<button type="button" class="rv-img-x" data-file-drop="${i}" aria-label="Quitar ${esc(x.name)}">×</button>`;
  const images = files.map((x, i) => (x.n ? `<figure class="rv-img" draggable="true" data-img="${x.n}" title="${esc(x.name)} · ${kb(x.size)}. Arrástrala al texto para colocarla"><img src="${esc(x.url)}" alt="" /><figcaption>${imageTag(x.n)}</figcaption>${drop(x, i)}</figure>` : '')).join('');
  const others = files.map((x, i) => (x.n ? '' : `<li><span>${esc(x.name)}</span><small>${kb(x.size)}</small>${drop(x, i)}</li>`)).join('');
  return `${images}${others ? `<ul class="rv-extras">${others}</ul>` : ''}`;
};

// Paso 5, al llegar, como «Generar informe» de Resolver: SIA lee lo escrito, lo mejora y prepara el
// borrador del escalado (de momento, un simulacro); después, el borrador, directamente.
export const draftPhases = (hasFiles) => phasesHtml(['Leyendo todo lo que has escrito', 'Formateando y mejorando el texto', ...(hasFiles ? ['Unificando archivos'] : []), 'Preparando el borrador del escalado']);

// Antes de escalar, el borrador de lo que se abre, como el «Borrador del informe» de Resolver: con lo
// escrito en cada paso, el análisis (si el motivo no es ya esa nota), los logs y si lleva adjuntos o no.
// Sin la situación inicial, la recurrencia ni los antecedentes. Se puede retocar (de momento no sale de SIA).
const ticketKind = (dest) => (!dest ? 'sin herramienta' : dest.opens === 'jira' ? `Jira de ${dest.project}` : dest.opens === 'remedy' ? 'incidencia de Remedy' : 'sin herramienta');
const kb = (size) => `${Math.max(1, Math.round(size / 1024))} KB`;
export const ticketHtml = (v, { issue, dests, check, files = [] }) => {
  const dest = destOf(v, dests), n3 = isN3(dest);
  const rows = [
    ['Destino', `${dest?.name || ''} · ${ticketKind(dest)}`],
    dest?.opens === 'jira' && ['Prioridad del Jira', priorityLabel(v.jiraPriority)],
    ['Título', `${issue.id} · ${issue.text || ''}`],
    n3 && ['Llamada a N3', n3CallLabel(v.n3Call)],
    n3 && ['Artefacto', v.artifact],
    n3 && ['Versión', v.version],
    ['Motivo del escalado', v.reason],
    ['Logs aportados', String(v.logs ?? '').trim() ? v.logs : 'Sin logs'],
    check.analysis && check.analysis.text.trim() !== String(v.reason ?? '').trim() && ['Análisis', check.analysis.text],
    ['Adjuntos', files.length ? `Sí (${files.length}): ${files.map((x) => x.name).join(', ')}` : 'No'],
    !opensTicket(dest) && ['Evidencia', v.sent],
  ].filter(Boolean);
  return `<div class="rv-rpanel"><section class="rv-rep rv-rep-mail">
          <div class="rv-rep-edit" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Borrador del escalado">${rows.map(([h, p]) => `<h5>${h}</h5><p>${esc(p || '')}</p>`).join('')}</div>
          ${files.map((x) => `<div class="rv-rep-att"><i>${FILE_ICON}</i><div><b>${esc(x.name)}</b><small>Adjunto · ${kb(x.size)}</small></div></div>`).join('')}
        </section></div>`;
};

// Escalar con un formulario (Maestros), en un aviso en vez de los pasos: qué hay que hacer, el enlace y, debajo (el
// campo lo pone el aviso), el ticket de Remedy creado. error: por qué no vale lo escrito.
export const formDialogHtml = (dest, error = '') => `<ol class="iss-esc-formsteps">
      <li>${dest.form ? `Crea el escalado en Remedy con el <a href="${esc(dest.form)}" target="_blank" rel="noopener">formulario de IOP Support ↗</a>.` : `Crea el escalado a ${esc(dest.name)} en Remedy.`}</li>
      <li>Escribe aquí el ticket de Remedy que se ha creado: irá en el nº de ticket de proveedor externo como <code>${esc(dest.vendorPrefix)}: INC…</code></li>
    </ol>${error ? `<p class="iss-esc-formerr">${esc(error)}</p>` : ''}`;
export const formPhases = () => phasesHtml(['Registrando en Remedy', 'Poniendo el nº de ticket de proveedor externo', `Pasando a Pendiente (${PENDING_REASON})`]);

// Al acabar: lo que se ha hecho y el escalado, para copiar su clave. Hasta conectar Jira, el nuevo es
// de ejemplo y se dice. result: resultTicket; teams: teamsReport (escalate.js), el mensaje para el canal
// de Incidencias de Teams en un problema de SISU con prioridad Muy importante o más.
// Solo el Jira y lo que hay que hacer en Teams. escalation: escalationGroup, el grupo de escalado que hay que crear en
// Teams (SGA y Ambas, críticas o muy importantes).
export const doneHtml = (result, target, mode, rootCause, teams = null, escalation = null) => `<i class="iss-esc-done-ok" aria-hidden="true">✓</i>
          <h4>${mode === 'link' ? 'Escalado actualizado' : 'Problema escalado'}</h4>
          <p>${mode === 'link' ? `Comentado en Jira y en Remedy · Pendiente (${PENDING_REASON})` : `A ${esc(target)} · ${!rootCause ? `Registrado en Remedy · Pendiente (${PENDING_REASON}) · Centro avisado` : 'Registrado en Remedy · Sigue Resuelta'}`}</p>
          ${result ? `<div class="iss-esc-ticket"><span>${result.ticket.startsWith('INC') ? 'Escalado' : 'Jira'}</span><code>${esc(result.ticket)}</code><button type="button" class="lab-btn" data-copy="${esc(result.ticket)}">Copiar</button></div>
          ${result.sample ? '<small>De ejemplo hasta conectar Jira</small>' : ''}` : ''}
          ${teams ? `<div class="iss-esc-teams-done"><p>Repórtalo por <a href="${esc(TEAMS_INCIDENTS)}" target="_blank" rel="noopener">Teams</a> como:</p><div class="iss-esc-ticket"><code>${esc(teams)}</code><button type="button" class="lab-btn" data-copy="${esc(teams)}">Copiar</button></div></div>` : ''}
          ${escalation ? `<div class="iss-esc-group-rule"><p><b>Crea el grupo de escalado en Teams</b>, por su prioridad, con este nombre:</p>
            <div class="iss-esc-ticket"><code>${esc(escalation.name)}</code><button type="button" class="lab-btn" data-copy="${esc(escalation.name)}">Copiar</button></div>
            <p>Y, como mínimo, con:</p><ul>${escalation.people.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}`;

// Al escalar: lo que hace SIA (de momento, un simulacro, como el cierre de Resolver). Al crear, el
// escalado nuevo se registra en Remedy con su clave y lo nuevo ([NUEVO ESCALADO]); al actualizar, el
// comentario va al escalado y a Remedy ([ACTUALIZAR ESCALADO]).
export const closePhases = (v, rootCause) => phasesHtml(v.mode === 'link'
  ? ['Comentando en el escalado', 'Registrando en Remedy', 'Poniendo el nº de ticket de proveedor externo', `Pasando a Pendiente (${PENDING_REASON})`]
  : ['Creando el escalado', 'Registrando en Remedy', 'Poniendo el nº de ticket de proveedor externo', 'Avisando al centro', ...(rootCause ? [] : [`Pasando a Pendiente (${PENDING_REASON})`])]);

// La barra lleva los pasos de los dos flujos; la vista enseña los del elegido (FLOWS) y marca su último.
// La barra de pasos: la decisión del principio (unir o nuevo, el 1) no es un paso, así que no sale y
// el nuevo escalado se numera del 1 al 4. Al abrir no se ve; la enseña escalate-view.js en el flujo elegido.
// El número de cada paso, su sitio en su flujo (sin el 1).
const stepper = (mode) => {
  const flow = FLOWS[mode === 'link' ? 'link' : 'escalate'];
  const numOf = (n) => (FLOWS.escalate.includes(n) ? FLOWS.escalate : FLOWS.link).indexOf(n);
  return `<ol class="rv-steps" hidden>${STEPS.filter((s) => s.n !== 1).map((s) => `<li data-step-mark="${s.n}"${s.n === flow.at(-1) ? ' class="last"' : ''}${flow.includes(s.n) ? '' : ' hidden'}><i>${numOf(s.n)}</i><span>${s.title}</span></li>`).join('')}</ol>`;
};
const FILE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>';

// `issue`: la issue abierta; `dests`: el catálogo; `found`: las coincidencias (findEscalations);
// `check`: lo que dice el bridge (las notas, la de análisis y la de antecedentes); `saved`: el
// borrador, si lo hay; `link`: su ticket en Remedy.
export const escalateForm = ({ issue, dests, found = [], check, saved = null, link = null }) => {
  const v = startValues({ issue, open: found, check, saved });
  const rootCause = issue.status === 'RESOLVED';
  const analysis = check.analysis;
  return `<form class="iss-act-form rv iss-esc" data-act-form="escalate" data-step="1" novalidate>
    <header class="rv-head"><h3>${rootCause ? 'Escalar por la causa raíz' : 'Escalar incidencia'}</h3>${issueRef(issue.id, link)}</header>
    ${stepper(v.mode)}
    <input type="hidden" name="step" value="1" />
    <input type="hidden" name="mode" value="${v.mode === 'link' ? 'link' : 'escalate'}" />
    <input type="hidden" name="formTicket" value="" />
    <div class="rv-body">
      <section class="rv-step rv-step-one iss-esc-pick" data-rstep="1">
        <div class="iss-esc-find">
          <input type="radio" class="iss-sr" name="linked" value="other" tabindex="-1" aria-hidden="true"${v.linked === 'other' ? ' checked' : ''} />
          <i>${SEARCH}</i>
          <input name="linkedOther" class="iss-mono" value="${esc(v.linkedOther || '')}" placeholder="Busca un ticket de Jira: PROYECTO-número o INC…" aria-label="Buscar un ticket de Jira" autocomplete="off" spellcheck="false" />
          <span data-esc-linked>${linkedText(v.linkedOther)}</span>
        </div>
        <div class="rv-cap"><b>Tickets que pueden tener similitud con esta incidencia</b></div>
        <div class="rv-text iss-esc-scroll">
          <fieldset class="iss-esc-open">
            ${foundListHtml(found, v, dests)}
          </fieldset>
        </div>
      </section>

      <section class="rv-step rv-step-one" data-rstep="${FEED}" hidden>
        <div class="rv-cap"><b>Comentario para <span class="iss-mono" data-esc-feed-ticket></span></b><small class="iss-esc-from">Se añade al escalado y a Remedy</small></div>
        <div class="rv-text">
          <div class="iss-field rv-grow"><textarea class="rv-ed iss-esc-comment" id="iss-f-comment" name="comment" aria-label="Comentario para el escalado">${esc(v.comment || '')}</textarea>${noteMeter(v.comment, 'comment')}</div>
        </div>
      </section>

      <section class="rv-step rv-step-one" data-rstep="2" hidden>
        <div class="rv-cap"><b>¿A quién se escala?</b><button type="button" class="rv-link iss-esc-ai" data-esc-help>¿Dudas? Pregúntale a la IA</button></div>
        <div class="rv-text iss-esc-scroll">
          ${destCards(dests, v, issue, recommendDests(issue, dests, found, check.analysis?.text))}
        </div>
      </section>

      <section class="rv-step rv-step-one" data-rstep="${REVIEW}" hidden>
        <div class="rv-cap"><b>Lo abierto ahora en Jira</b><small class="iss-esc-from"><span data-esc-revision-scope></span> · elige una para unir la incidencia a ella, o sigue con un escalado nuevo</small></div>
        <div class="rv-text iss-esc-scroll"><div class="iss-esc-open iss-esc-review" data-esc-revision></div></div>
      </section>

      <section class="rv-step" data-rstep="3" hidden>
        <div class="rv-cap"><b>Motivo del escalado</b>${analysis ? doneMark(analysis, (v.reason ?? '') !== analysis.text) : ''}</div>
        <div class="rv-text">
          <div class="iss-field rv-grow"><div class="rv-ed" contenteditable="plaintext-only" id="iss-f-reason" data-ed="reason" role="textbox" aria-multiline="true" aria-label="Motivo del escalado">${toHtml(v.reason || '')}</div><input type="hidden" name="reason" value="${esc(v.reason || '')}" />${noteMeter(v.reason, 'reason')}</div>
        </div>
        <aside class="rv-dock" data-esc-dock>
          <p class="rv-dock-hint">Suelta aquí los archivos</p>
          <div class="iss-esc-files" data-esc-file-list></div>
          <label class="rv-dock-add"><input type="file" multiple data-esc-files />${FILE_ICON}<span>Archivos</span><small>Pulsa, pega o arrastra</small></label>
        </aside>
      </section>

      <section class="rv-step rv-step-one" data-rstep="4" hidden>
        <div class="rv-cap"><b>Lo que pide el destino</b></div>
        <div class="rv-text iss-esc-scroll" data-esc-reqs>${requirementsHtml(v, { issue, dests })}</div>
      </section>

      <section class="rv-step rv-step-one" data-rstep="${LAST}" hidden>
        <div class="rv-cap rv-cap-center rv-cap-final" data-esc-cap hidden><b>Borrador del escalado</b></div>
        <div class="rv-text">
          <div class="rv-review" data-esc-ticket hidden></div>
          ${loaderHtml({ title: '' }).replace('data-loader>', 'data-loader hidden>')}
          <div class="iss-esc-done" data-esc-done hidden></div>
        </div>
      </section>
    </div>
    <p class="iss-act-err" hidden></p>
    <footer>
      <small class="iss-autosave" data-autosave>${saved?.at ? `Borrador guardado ${localShort(saved.at)}` : 'El borrador se guarda solo mientras escribes'}</small>
      <button type="button" class="lab-btn rv-back" data-step-back hidden>Atrás</button>
      <button type="button" class="lab-btn primary rv-next" data-step-next>${STEPS[1].title}</button>
      <button type="submit" class="lab-btn primary rv-next" data-confirm-send hidden>Crear escalado</button>
      <button type="button" class="lab-btn primary rv-next" data-esc-close hidden>Cerrar</button>
    </footer>
    <section class="iss-esc-detail" data-esc-detail hidden></section>
  </form>`;
};
