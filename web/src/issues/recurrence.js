// La pestaña Recurrencia y su ventana de buscar (el HTML, sin E/S; el cableado,
// recurrence-view.js; la regla, el bridge: server/issues/recurrence.js).
// - La pestaña enseña la recurrencia que tiene en Remedy (de quién es hija y sus
//   hijas), cuántas abiertas hay con los filtros del método y los botones de
//   buscar y de «Sin recurrencia».
// - La ventana, con el formato de la de Escalar, filtra las abiertas del mismo
//   origen por centro (con su nombre) y por módulo («Todos»: sin filtro); por
//   defecto, los del método: en SGA, su centro; en SISU, su módulo; y por palabras
//   clave. Cada tarjeta tiene su detalle (como el de Escalar: ocupa la ventana).
//   Deja elegir varias tarjetas y relacionarlas en Remedy: una sola familia, con la
//   que nació primero de padre.
import { esc } from '../ui/html.js';
import { pickerHtml } from '../ui/picker.js';
import { SEVERITY_ES, STATUS_ES, when } from './format.js';
import { BACK_ARROW } from '../ui/wizard.js';
import { issueRef } from './resolve-form.js';

// los nombres de los campos de la ventana, que la vista lee al elegir
export const SEARCH_FIELDS = { center: 'recur:center', module: 'recur:module', q: 'recur:q', pick: 'recur:pick' };

// las abiertas con los filtros del método que aún no son de su familia (la cuenta de la pestaña)
export const openMates = (r) => r.candidates.filter((c) => !c.inFamily).length;
const sameFilters = (a, b) => a.center === b.center && a.module === b.module && (a.q || '') === (b.q || '');
// un centro, por su nombre (el código, si no lo hay)
const centerLabel = (options, code) => options.center.find((c) => c.code === code)?.name || code;
// lo que dicen unos filtros: «del centro BR-SAO PAULO ECOM · módulo EPAC · «impresora»», «de todos los centros»
export const filtersText = (f, options) => [f.center ? `del centro ${centerLabel(options, f.center)}` : 'de todos los centros',
  ...(f.module ? [`módulo ${f.module}`] : []), ...(f.q ? [`«${f.q}»`] : [])].join(' · ');

// recurrence: lo del bridge ({ filters, method, options, centerName, parent, children, candidates, note, editable });
// related: lo enlazado que trae la foto del CSV, si lo trae; sisu: el origen de la issue
export const recurrenceHtml = ({ recurrence: r, related = '', sisu = false }) => {
  const linked = !!r.parent || r.children.length > 0;
  return `<h4 class="iss-sub">En Remedy</h4>
    <p class="iss-recur-state">${r.parent ? `Es recurrencia de <b>${esc(r.parent)}</b>.`
      : r.children.length ? `Es la padre de ${r.children.map((c) => `<b>${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar.'}</p>
    ${related ? `<p class="iss-linked">${related.split('|').map((x) => `<span>${esc(x.trim())}</span>`).join('')}</p>` : ''}
    <h4 class="iss-sub">Buscar recurrencia</h4>
    <p class="iss-recur-state">Abiertas ${esc(filtersText(r.method, r.options))} · ${sisu ? 'SISU' : 'SGA'}, los filtros del método: <b>${openMates(r)}</b> sin relacionar con esta.</p>
    ${r.editable ? `<div class="iss-recur-foot">
      <button type="button" class="lab-btn primary" data-recur-open>Buscar recurrencia</button>
      ${linked ? '' : `<button type="button" class="lab-btn" data-recur-none title="${esc(r.note)}">Sin recurrencia</button><small>Deja la nota [RECURRENCIA]: «${esc(r.note)}»</small>`}
    </div>` : '<p class="iss-low">Solo se relaciona en una incidencia de tu mesa.</p>'}`;
};

// Los dos filtros de la ventana («Todos»: sin filtro), las palabras clave y volver a los del método si se han cambiado
const ALL = '';
const filtersHtml = (r) => `<div class="rc-filters">
      <div class="iss-field"><span>Centro</span>${pickerHtml({ id: 'iss-recur-center', name: SEARCH_FIELDS.center, value: r.filters.center,
        groups: [{ options: [{ value: ALL, label: 'Todos los centros' }, ...r.options.center.map((c) => ({ value: c.code, label: c.name, hint: c.code }))] }] })}</div>
      <div class="iss-field"><span>Módulo</span>${pickerHtml({ id: 'iss-recur-module', name: SEARCH_FIELDS.module, value: r.filters.module,
        groups: [{ options: [{ value: ALL, label: 'Todos los módulos' }, ...r.options.module.map((m) => ({ value: m, label: m }))] }] })}</div>
      <label class="iss-field rc-q"><span>Palabra clave</span><input type="search" name="${SEARCH_FIELDS.q}" value="${esc(r.filters.q || '')}" placeholder="En el resumen o en lo que dice el centro" autocomplete="off" spellcheck="false" /></label>
      ${sameFilters(r.filters, r.method) ? '<small class="rc-default">Los del método</small>' : '<button type="button" class="rv-link" data-recur-reset>Volver a los del método</button>'}
    </div>`;

// Una incidencia que cumple los filtros, como las tarjetas de Escalar: se marca entera; la de su
// misma familia, apagada
const cardHtml = (c, checked) => {
  const family = c.parent ? `Hija de ${c.parent}` : c.children.length ? `Padre de ${c.children.length}` : '';
  const why = [SEVERITY_ES[c.priority] || c.priority, family, c.inFamily ? 'Ya relacionada con esta' : ''].filter(Boolean);
  return `<label class="iss-esc-card rc-card${c.inFamily ? ' off' : ''}">
      <input type="checkbox" class="iss-sr" name="${SEARCH_FIELDS.pick}" value="${esc(c.id)}"${checked ? ' checked' : ''}${c.inFamily ? ' disabled' : ''} />
      <span><b class="iss-mono">${esc(c.id)}</b> · ${esc(c.centerName || c.center || '—')}${c.module ? ` · ${esc(c.module)}` : ''}</span>
      <small>${esc(c.text)} · abierta el ${when(c.reported)}</small>
      <span class="iss-esc-why"><small>${why.map(esc).join(' · ')}</small><button type="button" class="rv-link" data-recur-detail="${esc(c.id)}">Ver detalle</button></span>
    </label>`;
};

// La ventana: issue (su id, su origen), search (lo del bridge para estos filtros), picked (las elegidas,
// también las que estos filtros no enseñan), busy (relacionando), error (el último rechazo) y link (Remedy)
export const recurrenceModalHtml = ({ issue, search: r, picked = new Set(), busy = false, error = '', link = null }) => `<form class="iss-act-form rv iss-esc rc" data-recur-form novalidate>
    <header class="rv-head"><h3>Buscar recurrencia</h3>${issueRef(issue.id, link)}</header>
    <div class="rv-body">
      <section class="rv-step rv-step-one">
        <div class="rv-cap"><b>Incidencias abiertas que pueden ser del mismo problema</b><small class="iss-esc-from">${r.candidates.length} · ${esc(filtersText(r.filters, r.options))} · ${issue.sisu ? 'SISU' : 'SGA'}</small>${filtersHtml(r)}</div>
        <div class="rv-text rc-list">
          ${r.candidates.length ? r.candidates.map((c) => cardHtml(c, picked.has(c.id))).join('')
            : `<p class="iss-esc-none">Ninguna otra abierta ${sameFilters(r.filters, r.method) ? 'del mismo problema' : 'con estos filtros'}</p>`}
        </div>
      </section>
    </div>
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer>
      <small class="iss-autosave">${picked.size ? `${picked.size} elegida${picked.size === 1 ? '' : 's'}: ${esc([...picked].join(', '))} · la padre será la que nació primero` : 'Marca las que son del mismo problema'}</small>
      <button type="button" class="lab-btn" data-act-cancel>Cancelar</button>
      <button type="submit" class="lab-btn primary rv-next"${busy || !picked.size ? ' disabled' : ''}>${busy ? 'Relacionando…' : 'Relacionar'}</button>
    </footer>
    <section class="iss-esc-detail" data-recur-detail-box hidden></section>
  </form>`;

// El detalle de una incidencia de la lista, como el de un ticket en Escalar: ocupa toda la ventana, con
// «Volver al listado» arriba. issue: la del bridge (GET /api/issues/:id); card: su tarjeta (el nombre de
// su centro y su módulo)
const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const LAST_NOTES = 3;
export const recurrenceDetailHtml = (i, card = {}) => {
  const family = i.parent ? `Es recurrencia de <b class="iss-mono">${esc(i.parent)}</b>.`
    : i.children?.length ? `Es la padre de ${i.children.map((c) => `<b class="iss-mono">${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar en Remedy.';
  const notes = (i.worklog || []).slice(-LAST_NOTES).reverse();
  return `<header class="iss-esc-detail-h">
      <button type="button" class="lab-btn iss-esc-detail-back" data-recur-detail-back>${BACK_ARROW}Volver al listado</button>
      <h3>${esc(i.text || i.id)}</h3>
      <b class="iss-mono">${esc(i.id)}</b>
    </header>
    <dl class="iss-esc-facts">
      ${fact('Estado', `<span class="iss-esc-state">${esc(STATUS_ES[i.status] || i.status || '—')}</span>`)}
      ${fact('Criticidad', esc(SEVERITY_ES[i.priority] || i.priority || '—'))}
      ${fact('Centro', esc(card.centerName || i.center || '—'))}
      ${fact('Módulo', esc(card.module || '—'))}
      ${fact('Responsable', esc(i.assignee || 'Nadie en Remedy'))}
      ${fact('Abierta', i.reported ? when(i.reported) : '—')}
    </dl>
    <section class="iss-esc-detail-sec"><h4>Lo que dice el centro</h4><p>${esc(i.notes || 'Sin descripción.')}</p></section>
    <section class="iss-esc-detail-sec"><h4>Categoría operacional</h4><p>${esc(i.categorization?.operational || '—')}</p></section>
    <section class="iss-esc-detail-sec"><h4>Recurrencia en Remedy</h4><p>${family}</p></section>
    <section class="iss-esc-detail-sec"><h4>Últimas notas de Remedy</h4>${notes.length
      ? notes.map((n) => `<p><small>${esc(n.who)} · ${when(n.at)}</small>${esc(n.text)}</p>`).join('')
      : '<p class="iss-esc-none-text">Sin notas.</p>'}</section>`;
};
