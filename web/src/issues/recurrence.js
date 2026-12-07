// La pestaña Relaciones y su ventana de buscar (el HTML, sin E/S; el cableado,
// recurrence-view.js; las reglas, el bridge: server/issues/recurrence.js y
// background.js). Son dos pasos del método, por orden:
// - Recurrencia: lo que tiene en Remedy, con su grupo dibujado como un árbol (la
//   padre arriba, sus hijas debajo), y buscarla o decir que no la hay. La nota
//   [RECURRENCIA] solo la dejan esos dos caminos: a mano no se escribe.
// - Antecedentes, después: si su grupo tiene resueltas o cerradas, esos son y se
//   registran; si no, se buscan igual que la recurrencia, entre las resueltas y
//   cerradas de un periodo (hasta 3 meses), o se dice que no los hay. Dejan la
//   nota [ANTECEDENTES].
// La pestaña solo informa; todo se hace con «Buscar relaciones», que abre la ventana
// en el paso que toca: primero la recurrencia y, hecha, los antecedentes (o
// directamente los antecedentes, si la recurrencia ya está hecha).
// La ventana es la misma para los dos (mode: 'recurrence' | 'background'), con el
// formato de la de Escalar: filtros de centro (con su nombre), módulo y palabras
// clave (por defecto, los del método: en SGA, su centro; en SISU, su módulo), y en
// antecedentes, el periodo; tarjetas con su detalle; varias a la vez, y relacionar
// después de confirmar el plan que hace el bridge con las relaciones de Remedy de
// ahora: un grupo nuevo (la padre, por defecto, la de mayor prioridad y más
// antigua; se puede elegir otra) o unirse al grupo que ya tiene alguna.
import { esc } from '../ui/html.js';
import { pickerHtml } from '../ui/picker.js';
import { SEVERITY_ES, STATUS_ES, when } from './format.js';
import { BACK_ARROW } from '../ui/wizard.js';
import { issueRef } from './resolve-form.js';
import { escalationsHtml } from './escalation-link.js';

// los nombres de los campos de la ventana, que la vista lee al elegir
export const SEARCH_FIELDS = { center: 'recur:center', module: 'recur:module', q: 'recur:q', days: 'recur:days', pick: 'recur:pick', parent: 'recur:parent' };

// Lo que cambia de un modo a otro: los textos de la ventana y su nota
const MODES = {
  recurrence: { step: 1, name: 'Recurrencia', title: 'Buscar recurrencia', list: 'Incidencias abiertas que pueden ser del mismo problema', none: 'Ninguna otra abierta',
    confirm: 'Confirmar la recurrencia', tag: 'RECURRENCIA', when: (c) => `abierta el ${when(c.reported)}` },
  background: { step: 2, name: 'Antecedentes', title: 'Buscar antecedentes', list: 'Incidencias resueltas o cerradas que pueden ser del mismo problema', none: 'Ninguna resuelta ni cerrada',
    confirm: 'Confirmar los antecedentes', tag: 'ANTECEDENTES', when: (c) => `${c.status === 'CLOSED' ? 'cerrada' : 'resuelta'} el ${when(c.resolved)}` },
};
const PERIOD_LABEL = { 7: 'La última semana', 30: 'El último mes', 90: 'Los últimos 3 meses' };

// las abiertas con los filtros del método que aún no son de su familia (la cuenta de la pestaña)
export const openMates = (r) => r.candidates.filter((c) => !c.inFamily).length;
const sameFilters = (a, b) => a.center === b.center && a.module === b.module && (a.q || '') === (b.q || '');
// un centro, por su nombre (el código, si no lo hay)
const centerLabel = (options, code) => options.center.find((c) => c.code === code)?.name || code;
// lo que dicen unos filtros: «del centro BR-SAO PAULO ECOM · módulo EPAC · «impresora»», «de todos los centros»
export const filtersText = (f, options) => [f.center ? `del centro ${centerLabel(options, f.center)}` : 'de todos los centros',
  ...(f.module ? [`módulo ${f.module}`] : []), ...(f.q ? [`«${f.q}»`] : [])].join(' · ');

// Un nodo del grafo: la incidencia (se abre al pulsarla) con su papel; la de ahora, resaltada; la que no
// está en la foto, solo su número; la resuelta o cerrada, un antecedente
const DONE = new Set(['RESOLVED', 'CLOSED']);
const nodeHtml = (n, role, me) => (n.missing
  ? `<span class="rc-node missing"><span class="rc-node-role">${role}</span><b class="iss-mono">${esc(n.id)}</b><small>Fuera de la foto</small></span>`
  : `<button type="button" class="rc-node${n.id === me ? ' me' : ''}${DONE.has(n.status) ? ' done' : ''}" data-id="${esc(n.id)}" title="${esc(n.text)}">
      <span class="rc-node-role">${role}${n.id === me ? ' · esta' : ''}${DONE.has(n.status) ? ' · antecedente' : ''}</span>
      <span class="rc-node-line"><b class="iss-mono">${esc(n.id)}</b><b class="k-sev ${esc(n.priority)}">${esc(SEVERITY_ES[n.priority] || n.priority)}</b></span>
      <small>${esc(n.centerName || n.center || '—')}${n.module ? ` · ${esc(n.module)}` : ''} · ${esc(STATUS_ES[n.status] || n.status)}</small>
      <span class="rc-node-text">${esc(n.text)}</span>
    </button>`);
// El grupo como un árbol: la padre arriba y sus hijas debajo, unidas con líneas
export const groupGraphHtml = (group, me) => `<div class="rc-tree" role="group" aria-label="Grupo de recurrencia de ${esc(group.parent.id)}">
      <div class="rc-tree-root">${nodeHtml(group.parent, 'Padre', me)}</div>
      <ul class="rc-tree-kids">${group.children.map((c) => `<li>${nodeHtml(c, 'Hija', me)}</li>`).join('')}</ul>
    </div>`;

// Los antecedentes en la pestaña, solo información: después de la recurrencia; anotados, la nota; los de su
// grupo, que se registrarán; si no, que se buscarán
const backgroundHtml = (r) => {
  const { steps, background: b } = r;
  if (!steps.recurrence) return '<p class="iss-low">Después de la recurrencia.</p>';
  if (steps.background) return `<p class="iss-recur-state">Anotados${b.note ? `: «${esc(b.note)}»` : '.'}</p>`;
  return b.found.length
    ? `<p class="iss-recur-state">Su grupo tiene ${b.found.length} resuelta${b.found.length === 1 ? '' : 's'} o cerrada${b.found.length === 1 ? '' : 's'}: son sus antecedentes, sin anotar aún.</p>
      <ul class="rc-found">${b.found.map((n) => `<li><b class="iss-mono">${esc(n.id)}</b> · ${esc(STATUS_ES[n.status] || n.status)}${n.resolved ? ` el ${when(n.resolved)}` : ''} · ${esc(n.text)}</li>`).join('')}</ul>`
    : '<p class="iss-recur-state">Sin anotar: su grupo no tiene resueltas ni cerradas.</p>';
};
// El paso con el que se abre «Buscar relaciones»: la recurrencia, si no está hecha o si ya lo están las
// dos (para volver a buscar); si no, los antecedentes
export const nextStep = (steps) => (steps.recurrence && !steps.background ? 'background' : 'recurrence');

// recurrence: lo del bridge ({ filters, method, options, centerName, parent, children, group, candidates, note,
// editable, steps, background }); related: lo enlazado que trae la foto del CSV, si lo trae; sisu: el origen
// de la issue; me: la issue
export const recurrenceHtml = ({ recurrence: r, related = '', sisu = false, me = '' }) => {
  return `<h4 class="iss-sub">Recurrencia</h4>
    <p class="iss-recur-state">${r.parent ? `Es recurrencia de <b>${esc(r.parent)}</b>.`
      : r.children.length ? `Es la padre de ${r.children.map((c) => `<b>${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar en Remedy.'}</p>
    ${r.group ? groupGraphHtml(r.group, me) : ''}
    ${related ? `<p class="iss-linked">${related.split('|').map((x) => `<span>${esc(x.trim())}</span>`).join('')}</p>` : ''}
    ${escalationsHtml(r)}
    <p class="iss-recur-state">${r.steps.recurrence ? 'Anotada.' : 'Sin anotar.'} Abiertas ${esc(filtersText(r.method, r.options))} · ${sisu ? 'SISU' : 'SGA'}, los filtros del método: <b>${openMates(r)}</b> sin relacionar con esta.</p>
    <h4 class="iss-sub">Antecedentes</h4>
    ${backgroundHtml(r)}
    ${r.editable ? `<div class="iss-recur-foot">
      <button type="button" class="lab-btn primary" data-rel-open data-step="${nextStep(r.steps)}">Buscar relaciones</button>
      <small>${r.steps.recurrence && !r.steps.background ? 'Los antecedentes, que faltan.' : r.steps.recurrence ? 'Las dos anotadas: vuelve a buscar si hace falta.' : 'Primero la recurrencia y, después, los antecedentes.'}</small>
    </div>` : '<p class="iss-low">Solo se relaciona en una incidencia de tu mesa.</p>'}`;
};

// Los filtros de la ventana («Todos»: sin filtro), las palabras clave, en antecedentes el periodo, y volver a
// los del método si se han cambiado
const ALL = '';
const filtersHtml = (r, mode) => `<div class="rc-filters">
      <div class="iss-field"><span>Centro</span>${pickerHtml({ id: 'iss-recur-center', name: SEARCH_FIELDS.center, value: r.filters.center,
        groups: [{ options: [{ value: ALL, label: 'Todos los centros' }, ...r.options.center.map((c) => ({ value: c.code, label: c.name, hint: c.code }))] }] })}</div>
      <div class="iss-field"><span>Módulo</span>${pickerHtml({ id: 'iss-recur-module', name: SEARCH_FIELDS.module, value: r.filters.module,
        groups: [{ options: [{ value: ALL, label: 'Todos los módulos' }, ...r.options.module.map((m) => ({ value: m, label: m }))] }] })}</div>
      ${mode === 'background' ? `<div class="iss-field rc-days"><span>Periodo</span>${pickerHtml({ id: 'iss-recur-days', name: SEARCH_FIELDS.days, value: String(r.days),
        groups: [{ options: r.periods.map((d) => ({ value: String(d), label: PERIOD_LABEL[d] || `${d} días` })) }] })}</div>` : ''}
      <label class="iss-field rc-q"><span>Palabra clave</span><input type="search" name="${SEARCH_FIELDS.q}" value="${esc(r.filters.q || '')}" placeholder="En el resumen o en lo que dice el centro" autocomplete="off" spellcheck="false" /></label>
      ${sameFilters(r.filters, r.method) ? '<small class="rc-default">Los del método</small>' : '<button type="button" class="rv-link" data-recur-reset>Volver a los del método</button>'}
    </div>`;

// Una incidencia que cumple los filtros, como las tarjetas de Escalar: se marca entera; la de su
// misma familia, apagada
const cardHtml = (c, checked, mode) => {
  const family = c.parent ? `Hija de ${c.parent}` : c.children.length ? `Padre de ${c.children.length}` : '';
  const why = [SEVERITY_ES[c.priority] || c.priority, family, c.inFamily ? 'Ya relacionada con esta' : ''].filter(Boolean);
  return `<label class="iss-esc-card rc-card${c.inFamily ? ' off' : ''}">
      <input type="checkbox" class="iss-sr" name="${SEARCH_FIELDS.pick}" value="${esc(c.id)}"${checked ? ' checked' : ''}${c.inFamily ? ' disabled' : ''} />
      <span><b class="iss-mono">${esc(c.id)}</b> · ${esc(c.centerName || c.center || '—')}${c.module ? ` · ${esc(c.module)}` : ''}</span>
      <small>${esc(c.text)} · ${MODES[mode].when(c)}</small>
      <span class="iss-esc-why"><small>${why.map(esc).join(' · ')}</small><button type="button" class="rv-link" data-recur-detail="${esc(c.id)}">Ver detalle</button></span>
    </label>`;
};

// En antecedentes, los que ya tiene su grupo: se registran tal cual
const groupFoundHtml = (group) => (group?.found.length ? `<div class="rc-group">
      <p>Su grupo (el de <b class="iss-mono">${esc(group.parent)}</b>) ya tiene ${group.found.length === 1 ? 'un antecedente' : `${group.found.length} antecedentes`}: ${group.found.map((c) => `<b class="iss-mono">${esc(c.id)}</b> (${MODES.background.when(c)})`).join(', ')}.</p>
      <button type="button" class="lab-btn primary" data-bg-register>Registrar los del grupo</button>
    </div>` : '');

// La ventana: mode (recurrence | background), issue (su id, su origen), search (lo del bridge para estos
// filtros), picked (las elegidas, también las que estos filtros no enseñan), busy (relacionando o preparando
// el plan), error (el último rechazo), link (Remedy) y plan (el que hay que confirmar: tapa la lista, como el detalle)
export const recurrenceModalHtml = ({ mode = 'recurrence', issue, search: r, picked = new Set(), busy = false, error = '', link = null, plan = null }) => {
  const m = MODES[mode];
  return `<form class="iss-act-form rv iss-esc rc${plan ? ' detailing' : ''}" data-recur-form data-mode="${mode}" novalidate>
    <header class="rv-head"><h3>${m.title}</h3><span class="rc-step">Paso ${m.step} de 2 · ${m.name}</span>${issueRef(issue.id, link)}</header>
    <div class="rv-body">
      <section class="rv-step rv-step-one">
        <div class="rv-cap">${mode === 'background' ? groupFoundHtml(r.group) : ''}<b>${m.list}</b><small class="iss-esc-from">${r.candidates.length} · ${esc(filtersText(r.filters, r.options))}${mode === 'background' ? ` · ${esc((PERIOD_LABEL[r.days] || '').toLowerCase())}` : ''} · ${issue.sisu ? 'SISU' : 'SGA'}</small>${filtersHtml(r, mode)}</div>
        <div class="rv-text rc-list">
          ${r.candidates.length ? r.candidates.map((c) => cardHtml(c, picked.has(c.id), mode)).join('')
            : `<p class="iss-esc-none">${m.none} ${sameFilters(r.filters, r.method) ? 'del mismo problema' : 'con estos filtros'}</p>`}
        </div>
      </section>
    </div>
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer>
      <small class="iss-autosave">${picked.size ? `${picked.size} elegida${picked.size === 1 ? '' : 's'}: ${esc([...picked].join(', '))}` : 'Marca las que son del mismo problema'}</small>
      ${mode === 'background' ? '<button type="button" class="lab-btn" data-bg-none title="Deja la nota [ANTECEDENTES] de que no los hay en este periodo">Sin antecedentes</button>'
        : r.parent || r.children?.length ? '' : `<button type="button" class="lab-btn" data-recur-none title="${esc(r.note)}">Sin recurrencia</button>`}
      <button type="button" class="lab-btn" data-act-cancel>Cancelar</button>
      <button type="submit" class="lab-btn primary rv-next"${busy || !picked.size ? ' disabled' : ''}>${busy && !plan ? 'Mirando sus relaciones…' : 'Relacionar'}</button>
    </footer>
    <section class="iss-esc-detail" data-recur-detail-box hidden></section>
    ${plan ? `<section class="iss-esc-detail rc-confirm" data-recur-confirm-box>${recurrenceConfirmHtml({ mode, issue, plan, busy, error })}</section>` : ''}
  </form>`;
};

// Confirmar el plan antes de relacionar (lo hace el bridge con las relaciones de Remedy de ahora):
// - grupo nuevo: la padre, por defecto la de mayor prioridad y más antigua; se puede elegir otra
//   (cada una es una tarjeta que se elige entera);
// - unirse: el grupo que ya tiene alguna, con su padre, y las que se le unen.
const ROLE = { parent: 'Padre', joins: 'Se une como hija', in: 'Ya es del grupo' };
export const recurrenceConfirmHtml = ({ mode = 'recurrence', issue, plan, busy = false, error = '' }) => {
  const joining = new Set(plan.links.map(([child]) => child));
  const roleOf = (m) => (m.id === plan.parent ? 'parent' : joining.has(m.id) ? 'joins' : 'in');
  const line = (m) => `<span><b class="iss-mono">${esc(m.id)}</b>${m.id === issue.id ? ' · esta' : ''} · ${esc(m.centerName || m.center || '—')}</span>
        <small>${esc(m.text)} · ${DONE.has(m.status) ? MODES.background.when(m) : MODES.recurrence.when(m)}</small>
        <span class="iss-esc-why"><small>${esc(SEVERITY_ES[m.priority] || m.priority || '—')}${m.id === plan.defaultParent && plan.kind === 'new' ? ' · la de mayor prioridad y más antigua' : ''}</small></span>`;
  const members = plan.kind === 'new'
    ? plan.members.map((m) => `<label class="iss-esc-card rc-card"><input type="radio" class="iss-sr" name="${SEARCH_FIELDS.parent}" value="${esc(m.id)}"${m.id === plan.parent ? ' checked' : ''}${busy ? ' disabled' : ''} />${line(m)}</label>`).join('')
    : plan.members.map((m) => `<div class="iss-esc-card rc-card rc-${roleOf(m)}"><span class="rc-role">${ROLE[roleOf(m)]}</span>${line(m)}</div>`).join('');
  return `<header class="iss-esc-detail-h">
      <button type="button" class="lab-btn iss-esc-detail-back" data-recur-confirm-back${busy ? ' disabled' : ''}>${BACK_ARROW}Volver al listado</button>
      <h3>${MODES[mode].confirm}</h3>
      <b class="iss-mono">${esc(issue.id)}</b>
    </header>
    <section class="iss-esc-detail-sec"><h4>${plan.kind === 'new' ? 'Grupo nuevo' : `Unirse al grupo de ${esc(plan.parent)}`}</h4>
      <p>${plan.kind === 'new'
        ? 'Ninguna tiene relaciones en Remedy: se crea un grupo. La padre es, por defecto, la de mayor prioridad y, de esas, la más antigua; elige otra si hace falta.'
        : `Alguna ya es del grupo de <b class="iss-mono">${esc(plan.parent)}</b> en Remedy: las demás se unen a él como hijas.`}</p></section>
    <section class="iss-esc-detail-sec"><h4>${plan.kind === 'new' ? 'Elige la padre' : 'El grupo'}</h4><div class="rc-members">${members}</div></section>
    <section class="iss-esc-detail-sec"><h4>En Remedy</h4><p>${plan.links.map(([c, p]) => `<b class="iss-mono">${esc(c)}</b> → hija de <b class="iss-mono">${esc(p)}</b>`).join('<br>')}</p>
      <p><small>Nota [${MODES[mode].tag}] en ${esc(issue.id)}</small>${esc(plan.note)}</p></section>
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer class="rc-confirm-foot"><button type="button" class="lab-btn primary rv-next" data-recur-confirm${busy ? ' disabled' : ''}>${busy ? 'Relacionando…' : 'Confirmar y relacionar'}</button></footer>`;
};

// El detalle de una incidencia de la lista, como el de un ticket en Escalar: ocupa toda la ventana, con
// «Volver al listado» arriba. issue: la del bridge (GET /api/issues/:id/detail); card: su tarjeta (el nombre
// de su centro y su módulo)
const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const LAST_NOTES = 3;
// back: el atributo de su botón de volver (el escalado del grupo usa el suyo, escalation-link.js), y su texto
export const recurrenceDetailHtml = (i, card = {}, { back = 'data-recur-detail-back', backText = 'Volver al listado' } = {}) => {
  const family = i.parent ? `Es recurrencia de <b class="iss-mono">${esc(i.parent)}</b>.`
    : i.children?.length ? `Es la padre de ${i.children.map((c) => `<b class="iss-mono">${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar en Remedy.';
  const notes = (i.worklog || []).slice(-LAST_NOTES).reverse();
  return `<header class="iss-esc-detail-h">
      <button type="button" class="lab-btn iss-esc-detail-back" ${back}>${BACK_ARROW}${backText}</button>
      <h3>${esc(i.text || i.id)}</h3>
      <b class="iss-mono">${esc(i.id)}</b>
    </header>
    <dl class="iss-esc-facts">
      ${fact('Estado', `<span class="iss-esc-state">${esc(STATUS_ES[i.status] || i.status || '—')}</span>`)}
      ${fact('Criticidad', esc(SEVERITY_ES[i.priority] || i.priority || '—'))}
      ${fact('Centro', esc(card.centerName || i.center || '—'))}
      ${fact('Módulo', esc(card.module || '—'))}
      ${fact('Responsable', esc(i.assignee || 'Nadie en Remedy'))}
      ${fact(DONE.has(i.status) ? 'Resuelta' : 'Abierta', esc(when(DONE.has(i.status) ? i.resolved : i.reported) || '—'))}
    </dl>
    <section class="iss-esc-detail-sec"><h4>Lo que dice el centro</h4><p>${esc(i.notes || 'Sin descripción.')}</p></section>
    ${i.resolution ? `<section class="iss-esc-detail-sec"><h4>Cómo se resolvió</h4><p>${esc(i.resolution)}</p></section>` : ''}
    <section class="iss-esc-detail-sec"><h4>Categoría operacional</h4><p>${esc(i.categorization?.operational || '—')}</p></section>
    <section class="iss-esc-detail-sec"><h4>Recurrencia en Remedy</h4><p>${family}</p></section>
    <section class="iss-esc-detail-sec"><h4>Últimas notas de Remedy</h4>${notes.length
      ? notes.map((n) => `<p><small>${esc(n.who)} · ${when(n.at)}</small>${esc(n.text)}</p>`).join('')
      : '<p class="iss-esc-none-text">Sin notas.</p>'}</section>`;
};
