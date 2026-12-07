// La pestaña Recurrencia y su ventana de buscar (el HTML, sin E/S; el cableado,
// recurrence-view.js; la regla, el bridge: server/issues/recurrence.js).
// - La pestaña enseña la recurrencia que tiene en Remedy (de quién es hija y sus
//   hijas), cuántas abiertas hay por el criterio del método y los botones de
//   buscar y de «Sin recurrencia».
// - La ventana busca las abiertas del mismo origen por un criterio (centro o
//   módulo; por defecto, el del método: en SGA, el mismo centro; en SISU, el
//   mismo módulo) y su valor, y deja elegir varias para relacionarlas en Remedy:
//   una sola familia, con la que nació primero de padre.
import { esc } from '../ui/html.js';
import { pickerHtml } from '../ui/picker.js';
import { SEVERITY_ES, when } from './format.js';

const BY = { center: 'Centro', module: 'Módulo' };
// los nombres de los campos de la ventana, que la vista lee al elegir
export const SEARCH_FIELDS = { by: 'recur:by', value: 'recur:value', pick: 'recur:pick' };

// las abiertas por el criterio del método que aún no son de su familia (la cuenta de la pestaña)
export const openMates = (r) => r.candidates.filter((c) => !c.inFamily).length;
const isMethod = (r) => r.by === r.method.by && r.value === r.method.value;
const where = (r, sisu) => `del ${BY[r.by].toLowerCase()} <b${r.by === 'center' ? ' class="iss-code"' : ''}>${esc(r.value || '—')}</b> · ${sisu ? 'SISU' : 'SGA'}`;

// recurrence: lo del bridge ({ by, value, method, options, parent, children, candidates, note, editable });
// related: lo enlazado que trae la foto del CSV, si lo trae; sisu: el origen de la issue
export const recurrenceHtml = ({ recurrence: r, related = '', sisu = false }) => {
  const linked = !!r.parent || r.children.length > 0;
  const open = openMates(r);
  return `<h4 class="iss-sub">En Remedy</h4>
    <p class="iss-recur-state">${r.parent ? `Es recurrencia de <b>${esc(r.parent)}</b>.`
      : r.children.length ? `Es la padre de ${r.children.map((c) => `<b>${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar.'}</p>
    ${related ? `<p class="iss-linked">${related.split('|').map((x) => `<span>${esc(x.trim())}</span>`).join('')}</p>` : ''}
    <h4 class="iss-sub">Buscar recurrencia</h4>
    <p class="iss-recur-state">Abiertas ${where(r, sisu)}, el criterio del método: <b>${open}</b> sin relacionar con esta.</p>
    ${r.editable ? `<div class="iss-recur-foot">
      <button type="button" class="lab-btn primary" data-recur-open>Buscar recurrencia</button>
      ${linked ? '' : `<button type="button" class="lab-btn" data-recur-none title="${esc(r.note)}">Sin recurrencia</button><small>Deja la nota [RECURRENCIA]: «${esc(r.note)}»</small>`}
    </div>` : '<p class="iss-low">Solo se relaciona en una incidencia de tu mesa.</p>'}`;
};

// Los filtros de la ventana: el criterio y su valor, y volver al del método si se ha cambiado
const filtersHtml = (r) => `<div class="iss-recur-search">
    <div class="iss-field"><span>Buscar por</span>${pickerHtml({ id: 'iss-recur-by', name: SEARCH_FIELDS.by, value: r.by,
      groups: [{ options: Object.entries(BY).map(([value, label]) => ({ value, label })) }] })}</div>
    <div class="iss-field"><span>${BY[r.by]}</span>${pickerHtml({ id: 'iss-recur-value', name: SEARCH_FIELDS.value, value: r.value,
      placeholder: 'Sin valores', disabled: !r.options[r.by].length, groups: [{ options: r.options[r.by].map((v) => ({ value: v, label: v })) }] })}</div>
    ${isMethod(r) ? `<small class="iss-recur-default">El del método: ${r.method.by === 'module' ? 'en SISU, el mismo módulo' : 'en SGA, el mismo centro'}.</small>`
    : `<button type="button" class="lab-btn" data-recur-reset>Volver al del método · ${esc(BY[r.method.by].toLowerCase())} ${esc(r.method.value || '—')}</button>`}
  </div>`;

// Una incidencia que cumple los filtros: su casilla y lo que la identifica; la de su misma familia, apagada
const rowHtml = (c, checked) => {
  const family = c.parent ? `Hija de ${esc(c.parent)}` : c.children.length ? `Padre de ${c.children.length}` : '';
  return `<label class="rc-row${c.inFamily ? ' off' : ''}">
      <input type="checkbox" name="${SEARCH_FIELDS.pick}" value="${esc(c.id)}"${checked ? ' checked' : ''}${c.inFamily ? ' disabled' : ''} />
      <span class="rc-main"><span class="rc-line"><b class="k-sev ${esc(c.priority)}">${esc(SEVERITY_ES[c.priority] || c.priority)}</b><span class="iss-code">${esc(c.center || '—')}</span><b>${esc(c.id)}</b><span class="iss-low">${when(c.reported)}</span>${family ? `<span class="iss-recur-tag${c.children.length ? ' padre' : ''}">${family}</span>` : ''}${c.inFamily ? '<span class="iss-recur-tag">Ya relacionada</span>' : ''}</span>
      <span class="rc-text">${esc(c.text)}</span></span>
    </label>`;
};

// La ventana: issue (su id y su origen), search (lo del bridge para estos filtros), picked (las elegidas,
// también las que estos filtros no enseñan), busy (relacionando) y error (el último rechazo)
export const recurrenceModalHtml = ({ issue, search: r, picked = new Set(), busy = false, error = '' }) => `<form class="iss-act-form rc" data-recur-form novalidate>
    <header><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><h3>Buscar recurrencia</h3><span>${esc(issue.id)}</span></header>
    ${filtersHtml(r)}
    <h4 class="iss-sub">Abiertas ${where(r, issue.sisu)} <span class="iss-low">· ${r.candidates.length}</span></h4>
    <div class="rc-list">${r.candidates.length ? r.candidates.map((c) => rowHtml(c, picked.has(c.id))).join('')
      : `<p class="iss-empty">Ninguna otra abierta ${isMethod(r) ? 'del mismo problema' : 'con este criterio'}.</p>`}</div>
    <footer>
      <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
      <span class="rc-count">${picked.size ? `${picked.size} elegida${picked.size === 1 ? '' : 's'}: ${esc([...picked].join(', '))}` : 'Elige las que son del mismo problema'}</span>
      <button type="submit" class="lab-btn primary"${busy || !picked.size ? ' disabled' : ''}>${busy ? 'Relacionando…' : 'Relacionar'}</button>
    </footer>
    <small class="rc-hint">En Remedy quedan en una sola familia: la padre es la que nació primero y las demás, sus hijas. Deja la nota [RECURRENCIA] en ${esc(issue.id)}.</small>
  </form>`;
