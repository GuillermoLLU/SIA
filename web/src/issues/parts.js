// Piezas de HTML que comparten la mesa y la pantalla de trabajo.
import { esc } from '../ui/html.js';
import { SEVERITY_ES, REASON_ES, JIRA_ES, since, whenIso, when, stillInfo } from './format.js';

// El icono de recargar que acompaña a la fecha de la foto de Remedy (la mesa, el Backlog)
export const REFRESH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>';

export const sev = (p) => `<span class="iss-sev ${esc(p)}">${esc(SEVERITY_ES[p] || p)}</span>`;
export const origin = (i) => `<span class="iss-origin${i.sisu ? ' sisu' : ''}">${i.sisu ? 'SISU' : 'SGA'}</span>`;

// Me la ha traspasado alguien: la marca y, al pasar por el icono, de quién
// viene, cuándo y por qué.
const INFO = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
// Un icono de información con su explicación en el tooltip de la vista (tip.js)
export const infoTip = (text) => `<span class="iss-tip" tabindex="0" aria-label="${esc(text)}">${INFO}<span class="iss-tip-box" role="tooltip">${esc(text)}</span></span>`;
export const handed = (t) => (t ? `<span class="iss-handed"><span class="iss-tag-handed">Traspasada</span><span class="iss-tip" tabindex="0" aria-label="De ${esc(t.from || 'alguien')}: ${esc(t.reason || 'sin motivo')}">${INFO}<span class="iss-tip-box" role="tooltip"><b>${esc(t.from || 'Alguien')}</b> te la traspasó el ${whenIso(t.at)}${t.reason ? `<i>${esc(t.reason)}</i>` : ''}</span></span></span>` : '');

// Una pendiente de terceros: los días sin moverse, bien a la vista y con su color (format.js stillLevel).
// (Las que tienen el Jira resuelto salen las primeras, marcadas para cerrarlas: format.js resolvedFirst.)
const still = (i, now) => {
  const s = stillInfo(i, now);
  return `<span class="iss-still ${s.level}" title="Sin moverse desde el ${when(i.modified)}"><b>${s.label}</b> sin moverse</span>`;
};

// El Jira al que espera, con su estado; en su lugar iría el motivo de Remedy, que dice menos.
const jira = (j) => `<span class="iss-jira ${esc(j.state)}" title="Jira ${esc(JIRA_ES[j.state] || j.state)}${j.status ? ` (${esc(j.status)})` : ''}${j.state === 'resolved' ? ': ya puedes resolver la incidencia' : ''}">${esc(j.key)}<i>${esc(JIRA_ES[j.state] || j.state)}</i></span>`;
const waitingFor = (i) => (i.jira ? jira(i.jira) : i.reason ? `<span class="iss-reason">${esc(REASON_ES[i.reason] || i.reason)}</span>` : '');
// De quién es, en el seguimiento del equipo
const owner = (i) => `<span class="iss-owner${i.mine ? ' mine' : ''}">${i.mine ? 'Tuya' : esc(i.owner || 'Sin dueño')}</span>`;

// Una issue en una lista; `key` dice qué tiempo enseñar (en curso, esperando o resuelta).
// 'team': un escalado del equipo, con su dueño.
export const item = (i, key, now) => {
  const waiting = key === 'waiting' || key === 'team';
  return `<button class="iss-item" data-id="${esc(i.id)}">
    <span class="iss-line">${sev(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origin(i)}${key === 'team' ? owner(i) : ''}${waiting ? waitingFor(i) : ''}${handed(i.transferred)}${waiting ? '' : `<span class="iss-when">${since(i, key, now)}</span>`}</span>
    <span class="iss-text">${esc(i.text)}</span>${waiting ? still(i, now) : ''}
  </button>`;
};

// Un escalado del equipo: la fila y, bajo sus días, su botón, solo al pasar por encima: la de otro se
// reasigna (también a mí, que la paso a mi mesa); el Jira se abre si hay base de Jira.
// Una de las mías en Seguimiento: la fila y, bajo sus días, «Traspasar», solo al pasar por encima y si
// la tengo cogida en SIA (la base no traspasa una que no tienes).
export const mineWaitingItem = (i, now) => `<div class="iss-esc-row">${item(i, 'waiting', now)}${i.claimed ? `<div class="iss-esc-acts"><button type="button" data-desk-transfer="${esc(i.id)}">Traspasar</button></div>` : ''}</div>`;
export const teamItem = (e, now) => {
  const acts = [
    e.jira.url ? `<a href="${esc(e.jira.url)}" target="_blank" rel="noopener" title="Abrir ${esc(e.jira.key)} en Jira">Jira ↗</a>` : '',
    e.mine ? '' : `<button type="button" data-esc-reassign="${esc(e.id)}">Reasignar</button>`,
  ].join('');
  return `<div class="iss-esc-row">${item(e, 'team', now)}${acts ? `<div class="iss-esc-acts">${acts}</div>` : ''}</div>`;
};
