// El escalado de su grupo (sin DOM), en la pestaña Relaciones: si una incidencia de su grupo de recurrencia
// ya está escalada (lleva un Jira en su número de proveedor), no se vuelve a escalar: se vincula a ese Jira
// (server/issues/escalation-link.js). En la pestaña, cada Jira vivo con las que lo llevan (su detalle de Remedy,
// con «Ver detalle»), «Ver Jira» y, si se puede, «Vincular al escalado»; todo abre la ventana del escalado, con el
// detalle del Jira (del de Credenciales o del Sandbox), el de Remedy de las que lo llevan y, abajo, vincular.
// Antes de vincular, las notas obligatorias (su análisis): «Vincular al escalado» está siempre disponible en uno vivo y,
// si falta alguna, abre el aviso de notas obligatorias, como el de Escalar, donde el técnico escribe el análisis
// (y puede basarse en el de la relacionada).
import { esc } from '../ui/html.js';
import { STATUS_ES, when } from './format.js';
import { issueRef, notePoint, ALERT } from './resolve-form.js';
import { recurrenceDetailHtml } from './recurrence.js';

export const ANALYSIS_FIELD = 'el:analysis';
const ANALYSIS = 'Análisis';
const MAX_TEXT = 20000;   // el del bridge (server/issues/draft.js)

const statusOf = (s) => esc((STATUS_ES[s] || s || '').toLowerCase());
// las que lo llevan, cada una con su detalle de Remedy (key: para abrirlo desde la pestaña en la ventana de su escalado)
const fromHtml = (from, key) => from.map((f) => `<button type="button" class="rv-link el-inc" data-el-inc="${esc(f.id)}" data-el-key="${esc(key)}" title="Ver el detalle de ${esc(f.id)} en Remedy"><b class="iss-mono">${esc(f.id)}</b></button> (${statusOf(f.status)})`).join(', ');

// Solo se vincula a un escalado vivo (lo comprueba el bridge en Jira): e.jira { status, final } | { missing } |
// null (sin Jira o sin respuesta: no se sabe)
export const alive = (e) => !!e.jira && !e.jira.missing && !e.jira.final;

// En la pestaña: r.escalations [{ key, from, linked, jira }] y si es de mi mesa (r.editable). Solo los vivos: uno en
// estado final, que no existe o que no se ha podido mirar en Jira no se enseña (no se puede vincular a él)
export const escalationsHtml = (r) => {
  const list = (r.escalations || []).filter(alive);
  if (!list.length) return '';
  return `<h4 class="iss-sub">Escalado del grupo</h4>
    <p class="iss-recur-state">${list.length === 1 ? 'Una incidencia de su grupo ya está escalada' : 'Hay incidencias de su grupo ya escaladas'}: si es el mismo problema, analízala y vincúlala a ese Jira en lugar de escalar otra vez.</p>
    <ul class="el-list">${list.map((e) => `<li class="el-item${e.linked ? ' linked' : ''}">
      <span class="el-key"><b class="iss-mono">${esc(e.key)}</b><span class="el-state">${esc(e.jira.status)}</span>${e.linked ? '<span class="el-badge">Vinculada</span>' : ''}</span>
      <small>Lo ${e.from.length === 1 ? 'lleva' : 'llevan'} ${fromHtml(e.from, e.key)}</small>
      <span class="el-actions">
        <button type="button" class="lab-btn" data-el-open="${esc(e.key)}">Ver Jira</button>
        ${r.editable && !e.linked ? `<button type="button" class="lab-btn primary" data-el-open="${esc(e.key)}" data-el-link>Vincular al escalado</button>` : ''}
      </span>
    </li>`).join('')}</ul>`;
};

const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const dash = (v) => esc(v || '—');

// ¿Falta su análisis? (la nota obligatoria para vincular que se escribe en el aviso)
export const needsAnalysis = (d) => !!d && d.missing.includes(ANALYSIS);

// Lo que pasará al vincular, o por qué no se puede. Si falta una nota obligatoria, se puede pulsar igual: el aviso la pide.
export const linkState = (d) => {
  if (d.escalation.linked) return { can: false, text: `Ya está vinculada a ${d.escalation.key}.` };
  if (!d.editable) return { can: false, text: 'Solo se vincula una incidencia de tu mesa, abierta y sin resolver.' };
  if (d.jiraError) return { can: false, text: `No se puede comprobar en Jira que siga vivo: ${d.jiraError}` };
  if (!d.jira) return { can: false, text: `${d.escalation.key} no existe en Jira.` };
  if (d.final) return { can: false, text: `${d.escalation.key} está en un estado final (${d.jira.status || 'cerrado'}): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.` };
  if (d.missing.length) return { can: true, text: `Falta la nota obligatoria para vincular: ${d.missing.join(', ')}. Al vincular, te la pide.` };
  return { can: true, text: `Pasará a Pendiente de proveedor, con ${d.escalation.key} en el número de proveedor y la nota [ACTUALIZAR ESCALADO]${d.comments ? ', y se comentará en el Jira' : ''}.` };
};

// Su análisis, ya escrito, en la ventana
const analysisHtml = (d) => (d.analysis?.note
  ? `<section class="iss-esc-detail-sec el-analysis"><h4>Su análisis</h4><p class="el-text"><small>${esc(d.analysis.note.who || '')} · ${when(d.analysis.note.at)}</small>${esc(d.analysis.note.text)}</p></section>` : '');

// El aviso de notas obligatorias para vincular, con el formato del de Escalar (resolve-form.js resolveBlocked): las
// notas, con la que falta; debajo, escribir su análisis, con el de las relacionadas para basarse («Usar como base»
// lo copia en el campo, para retocarlo); «Anotar y vincular» lo anota y vincula.
export const blockedHtml = ({ issue, key, d, analysis = '', busy = false, error = '' }) => {
  const related = (d.analysis?.related || []).filter((r) => r.note);
  return `<div class="rb el-rb" role="alertdialog" aria-labelledby="rb-title" data-el-blocked>
    <div class="rb-head">
      <span class="rb-icon">${ALERT}</span>
      <div>
        <h3 id="rb-title">Aún no se puede vincular</h3>
        <p><b>${esc(issue.id)}</b> → <b>${esc(key)}</b></p>
      </div>
    </div>
    <ul class="rb-list">${d.required.map(notePoint).join('')}</ul>
    ${needsAnalysis(d) ? `<section class="el-write">
      <p class="iss-low">Escribe su análisis: qué le pasa y por qué es el mismo problema que el de ${esc(key)}. Puedes basarte en el de la incidencia relacionada.</p>
      ${related.map((r) => `<div class="el-base"><p class="el-text"><small>Análisis de <b class="iss-mono">${esc(r.id)}</b> · ${esc(r.note.who || '')} · ${when(r.note.at)}</small>${esc(r.note.text)}</p>
        <button type="button" class="lab-btn" data-el-base="${esc(r.id)}"${busy ? ' disabled' : ''}>Usar como base</button></div>`).join('')}
      <label class="el-field"><span class="iss-sr">Su análisis</span><textarea name="${ANALYSIS_FIELD}" rows="5" maxlength="${MAX_TEXT}" placeholder="Qué le pasa a esta incidencia y por qué es el mismo problema…"${busy ? ' disabled' : ''}>${esc(analysis)}</textarea></label>
    </section>` : ''}
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer class="rb-foot">
      <button type="button" class="lab-btn" data-el-unblock${busy ? ' disabled' : ''}>Volver al escalado</button>
      <button type="button" class="lab-btn primary" data-el-write${busy || !analysis.trim() ? ' disabled' : ''}>${busy ? 'Vinculando…' : 'Anotar y vincular'}</button>
    </footer>
  </div>`;
};

// La ventana: d, lo que da el bridge (GET /issues/:id/escalation/:clave); null mientras se pide. view: el detalle de
// Remedy de una de las que lo llevan ({ id, issue }), encima de todo, con «Volver al escalado»
export const escalationModalHtml = ({ issue, link = null, key, d = null, busy = false, error = '', analysis = '', view = null, blocked = false }) => {
  if (blocked && d) return blockedHtml({ issue, key, d, analysis, busy, error });
  const j = d?.jira;
  const state = d ? linkState(d) : { can: false, text: '' };
  const canLink = d && !d.escalation.linked && !d.final;
  const body = !d ? `<p class="iss-esc-none">Mirando ${esc(key)} en Jira…</p>`
    : `<p class="el-from">Lo ${d.escalation.from.length === 1 ? 'lleva' : 'llevan'} ${fromHtml(d.escalation.from, key)}, de su grupo de recurrencia: pulsa en una para ver su detalle de Remedy.${d.url ? ` <a href="${esc(d.url)}" target="_blank" rel="noopener">Abrir en Jira ↗</a>` : ''}</p>
      ${!j ? `<p class="iss-esc-none">${esc(d.jiraError || `${key} no existe en Jira.`)}</p>` : `
      <h4 class="el-title">${esc(j.summary || j.key)}</h4>
      <dl class="iss-esc-facts">
        ${fact('Estado', `<span class="iss-esc-state">${dash(j.status)}</span>`)}
        ${fact('Prioridad', dash(j.priority))}
        ${fact('Tipo', dash(j.type))}
        ${fact('Equipo', dash(j.team || j.project))}
        ${fact('Asignado', dash(j.assignee || 'Nadie'))}
        ${fact(j.resolved ? 'Resuelto' : 'Abierto', dash(when(j.resolved || j.created)))}
      </dl>
      ${j.key !== key ? `<p class="iss-low">Se movió de proyecto: ahora es <b class="iss-mono">${esc(j.key)}</b>.</p>` : ''}
      <section class="iss-esc-detail-sec"><h4>Descripción</h4><p class="el-text">${esc(j.description || 'Sin descripción.')}</p></section>
      <section class="iss-esc-detail-sec"><h4>Últimos comentarios${j.total > j.comments.length ? ` (${j.comments.length} de ${j.total})` : ''}</h4>${j.comments.length
        ? j.comments.map((c) => `<p class="el-text"><small>${esc(c.by)} · ${when(c.at)}</small>${esc(c.text)}</p>`).join('')
        : '<p class="iss-esc-none-text">Aún sin comentarios.</p>'}</section>`}
      ${analysisHtml(d)}`;
  return `<form class="iss-act-form rv iss-esc el${view ? ' detailing' : ''}" data-el-form novalidate>
    <header class="rv-head"><h3>Escalado del grupo · ${esc(key)}</h3>${issueRef(issue.id, link)}</header>
    <div class="rv-body"><section class="rv-step rv-step-one el-body">${body}</section></div>
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer>
      <small class="iss-autosave" data-el-state>${esc(state.text)}</small>
      <button type="button" class="lab-btn" data-act-cancel>Cerrar</button>
      ${canLink ? `<button type="submit" class="lab-btn primary rv-next"${busy || !state.can ? ' disabled' : ''}>${busy ? 'Vinculando…' : 'Vincular al escalado'}</button>` : ''}
    </footer>
    <section class="iss-esc-detail" data-el-detail${view ? '' : ' hidden'}>${view ? recurrenceDetailHtml(view.issue, {}, { back: 'data-el-back', backText: 'Volver al escalado' }) : ''}</section>
  </form>`;
};
