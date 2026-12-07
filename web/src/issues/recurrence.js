// La pestaña Recurrencia (su HTML, sin E/S; el cableado, recurrence-view.js;
// la regla, el bridge: server/issues/recurrence.js). Enseña la recurrencia que
// tiene en Remedy (de quién es hija y sus hijas) y las candidatas, las abiertas
// del mismo problema y del mismo origen, con su familia. Por defecto se buscan
// como dice el método (en SGA, del mismo centro; en SISU, del mismo módulo);
// dos selectores cambian el criterio (centro o módulo) y su valor. Desde una de
// mi mesa, sin recurrencia aún: enlazarla como hija de la padre de una candidata
// («Es recurrencia») o dejar dicho que no hay.
import { esc } from '../ui/html.js';
import { pickerHtml } from '../ui/picker.js';
import { item } from './parts.js';

const BY = { center: 'Centro', module: 'Módulo' };
// el nombre de los campos de los selectores, que la vista lee al elegir
export const SEARCH_FIELDS = { by: 'recur:by', value: 'recur:value' };

const isMethod = (r) => r.by === r.method.by && r.value === r.method.value;

// Buscar por: el criterio y su valor, y volver al del método si se ha cambiado
const searchHtml = (r) => `<div class="iss-recur-search">
    <div class="iss-field"><span>Buscar por</span>${pickerHtml({ id: 'iss-recur-by', name: SEARCH_FIELDS.by, value: r.by,
      groups: [{ options: Object.entries(BY).map(([value, label]) => ({ value, label })) }] })}</div>
    <div class="iss-field"><span>${BY[r.by]}</span>${pickerHtml({ id: 'iss-recur-value', name: SEARCH_FIELDS.value, value: r.value,
      placeholder: 'Sin valores', disabled: !r.options[r.by].length, groups: [{ options: r.options[r.by].map((v) => ({ value: v, label: v })) }] })}</div>
    ${isMethod(r) ? `<small class="iss-recur-default">El del método: ${r.method.by === 'module' ? 'en SISU, el mismo módulo' : 'en SGA, el mismo centro'}.</small>`
    : `<button type="button" class="lab-btn" data-recur-reset>Volver al del método · ${esc(BY[r.method.by].toLowerCase())} ${esc(r.method.value || '—')}</button>`}
  </div>`;

// recurrence: lo del bridge ({ by, value, method, options, parent, children, candidates, note, editable });
// related: lo enlazado que trae la foto del CSV, si lo trae; sisu: el origen de la issue
export const recurrenceHtml = ({ recurrence: r, related = '', sisu = false, now }) => {
  const linked = !!r.parent || r.children.length > 0;
  const canLink = r.editable && !linked;
  const where = `del ${BY[r.by].toLowerCase()} <b${r.by === 'center' ? ' class="iss-code"' : ''}>${esc(r.value || '—')}</b> · ${sisu ? 'SISU' : 'SGA'}`;
  const family = (c) => (c.parent ? `<span class="iss-recur-tag">Hija de ${esc(c.parent)}</span>`
    : c.children.length ? `<span class="iss-recur-tag padre">Padre de ${c.children.length}</span>` : '');
  const action = (c) => {
    if (!canLink) return '';
    if (c.blocked) return `<p class="iss-recur-why">${esc(c.blocked)}</p>`;
    return `<button type="button" class="lab-btn" data-recur-link="${esc(c.id)}" title="En Remedy, hija de ${esc(c.root)}, y la nota [RECURRENCIA]">Es recurrencia${c.root !== c.id ? ` · de ${esc(c.root)}` : ''}</button>`;
  };
  return `<h4 class="iss-sub">En Remedy</h4>
    <p class="iss-recur-state">${r.parent ? `Es recurrencia de <b>${esc(r.parent)}</b>.`
      : r.children.length ? `Es la padre de ${r.children.map((c) => `<b>${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar.'}</p>
    ${related ? `<p class="iss-linked">${related.split('|').map((x) => `<span>${esc(x.trim())}</span>`).join('')}</p>` : ''}
    <h4 class="iss-sub">Buscar recurrencia</h4>
    ${searchHtml(r)}
    <h4 class="iss-sub">Abiertas ${where} <span class="iss-low">· ${r.candidates.length}</span></h4>
    ${r.candidates.length
      ? `<div class="iss-recur-list">${r.candidates.map((c) => `<div class="iss-recur-row">${item(c, 'doing', now)}<div class="iss-recur-acts">${family(c)}${action(c)}</div></div>`).join('')}</div>`
      : `<p class="iss-empty">Ninguna otra abierta ${isMethod(r) ? 'del mismo problema' : 'con este criterio'}.</p>`}
    ${canLink ? `<footer class="iss-recur-foot"><button type="button" class="lab-btn" data-recur-none title="${esc(r.note)}">Sin recurrencia</button><small>Deja la nota [RECURRENCIA]: «${esc(r.note)}»</small></footer>` : ''}
    ${r.editable ? '' : '<p class="iss-low">Solo se enlaza en una incidencia de tu mesa.</p>'}`;
};
