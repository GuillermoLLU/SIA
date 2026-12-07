// El escalado de su grupo (sin DOM), en la pestaña Relaciones: si una incidencia de su grupo de recurrencia
// ya está escalada (lleva un Jira en su número de proveedor), no se vuelve a escalar: se vincula a ese Jira
// (server/issues/escalation-link.js). En la pestaña, cada Jira con las que lo llevan, «Ver Jira» y, si se
// puede, «Vincular al escalado»; los dos abren la ventana del Jira, con su detalle (del Jira de Credenciales
// o del Sandbox) y, abajo, vincular.
import { esc } from '../ui/html.js';
import { STATUS_ES, when } from './format.js';
import { issueRef } from './resolve-form.js';

const fromText = (from) => from.map((f) => `<b class="iss-mono">${esc(f.id)}</b> (${esc((STATUS_ES[f.status] || f.status || '').toLowerCase())})`).join(', ');

// Solo se vincula a un escalado vivo (lo comprueba el bridge en Jira): e.jira { status, final } | { missing } |
// null (sin Jira o sin respuesta: no se sabe)
export const alive = (e) => !!e.jira && !e.jira.missing && !e.jira.final;
const jiraState = (e) => (!e.jira ? '<span class="el-state unknown" title="Configura Jira en ⚙️ Credenciales → Jira o enciende el Sandbox">Sin comprobar en Jira</span>'
  : e.jira.missing ? '<span class="el-state final">No existe en Jira</span>'
  : `<span class="el-state${e.jira.final ? ' final' : ''}">${esc(e.jira.status)}${e.jira.final ? ' · estado final' : ''}</span>`);

// En la pestaña: r.escalations [{ key, from, linked, jira }] y si es de mi mesa (r.editable)
export const escalationsHtml = (r) => {
  const list = r.escalations || [];
  if (!list.length) return '';
  const live = list.filter(alive);
  const intro = live.length ? `${list.length === 1 ? 'Una incidencia de su grupo ya está escalada' : 'Hay incidencias de su grupo ya escaladas'}: si es el mismo problema, vincúlala a un Jira vivo en lugar de escalar otra vez.`
    : list.every((e) => e.jira) ? 'Los escalados de su grupo ya no están vivos (en estado final o no existen): no se vincula a ellos; si el problema sigue, escala de nuevo.'
    : 'Su grupo tiene escalados, pero no se ha podido comprobar en Jira si siguen vivos: solo se vincula a uno vivo.';
  return `<h4 class="iss-sub">Escalado del grupo</h4>
    <p class="iss-recur-state">${intro}</p>
    <ul class="el-list">${list.map((e) => `<li class="el-item${e.linked ? ' linked' : ''}${e.jira?.final || e.jira?.missing ? ' final' : ''}">
      <span class="el-key"><b class="iss-mono">${esc(e.key)}</b>${jiraState(e)}${e.linked ? '<span class="el-badge">Vinculada</span>' : ''}</span>
      <small>Lo ${e.from.length === 1 ? 'lleva' : 'llevan'} ${fromText(e.from)}</small>
      <span class="el-actions">
        <button type="button" class="lab-btn" data-el-open="${esc(e.key)}">Ver Jira</button>
        ${r.editable && !e.linked && alive(e) ? `<button type="button" class="lab-btn primary" data-el-open="${esc(e.key)}" data-el-link>Vincular al escalado</button>` : ''}
      </span>
    </li>`).join('')}</ul>`;
};

const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const dash = (v) => esc(v || '—');

// Lo que pasará al vincular, o por qué no se puede
export const linkState = (d) => {
  if (d.escalation.linked) return { can: false, text: `Ya está vinculada a ${d.escalation.key}.` };
  if (!d.editable) return { can: false, text: 'Solo se vincula una incidencia de tu mesa, abierta y sin resolver.' };
  if (d.missing.length) return { can: false, text: `Para vincularla faltan en Remedy: ${d.missing.join(', ')}.` };
  if (d.jiraError) return { can: false, text: `No se puede comprobar en Jira que siga vivo: ${d.jiraError}` };
  if (!d.jira) return { can: false, text: `${d.escalation.key} no existe en Jira.` };
  if (d.final) return { can: false, text: `${d.escalation.key} está en un estado final (${d.jira.status || 'cerrado'}): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.` };
  return { can: true, text: `Pasará a Pendiente de proveedor, con ${d.escalation.key} en el número de proveedor y la nota [ACTUALIZAR ESCALADO]${d.comments ? ', y se comentará en el Jira' : ''}.` };
};

// La ventana: d, lo que da el bridge (GET /issues/:id/escalation/:clave); null mientras se pide
export const escalationModalHtml = ({ issue, link = null, key, d = null, busy = false, error = '' }) => {
  const j = d?.jira;
  const state = d ? linkState(d) : { can: false, text: '' };
  const body = !d ? `<p class="iss-esc-none">Mirando ${esc(key)} en Jira…</p>`
    : `<p class="el-from">Lo ${d.escalation.from.length === 1 ? 'lleva' : 'llevan'} ${fromText(d.escalation.from)}, de su grupo de recurrencia.${d.url ? ` <a href="${esc(d.url)}" target="_blank" rel="noopener">Abrir en Jira ↗</a>` : ''}</p>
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
        : '<p class="iss-esc-none-text">Aún sin comentarios.</p>'}</section>`}`;
  return `<form class="iss-act-form rv iss-esc el" data-el-form novalidate>
    <header class="rv-head"><h3>Escalado del grupo · ${esc(key)}</h3>${issueRef(issue.id, link)}</header>
    <div class="rv-body"><section class="rv-step rv-step-one el-body">${body}</section></div>
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer>
      <small class="iss-autosave">${esc(state.text)}</small>
      <button type="button" class="lab-btn" data-act-cancel>Cerrar</button>
      ${d && !d.escalation.linked && !d.final ? `<button type="submit" class="lab-btn primary rv-next"${busy || !state.can ? ' disabled' : ''}>${busy ? 'Vinculando…' : 'Vincular al escalado'}</button>` : ''}
    </footer>
  </form>`;
};
