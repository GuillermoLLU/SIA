// La pestaña Recurrencia (su HTML, sin E/S; el cableado, recurrence-view.js;
// la regla, el bridge: server/issues/recurrence.js). Enseña la recurrencia que
// tiene en Remedy (de quién es hija y sus hijas) y las candidatas, las abiertas
// del mismo problema (en SGA, del mismo centro; en SISU, del mismo módulo), con
// su familia. Desde una de mi mesa, sin recurrencia aún: enlazarla como hija de
// la padre de una candidata («Es recurrencia») o dejar dicho que no hay.
import { esc } from '../ui/html.js';
import { item } from './parts.js';

// recurrence: lo del bridge ({ by, value, parent, children, candidates, note, editable });
// related: lo enlazado que trae la foto del CSV, si lo trae
export const recurrenceHtml = ({ recurrence: r, related = '', now }) => {
  const linked = !!r.parent || r.children.length > 0;
  const canLink = r.editable && !linked;
  const where = r.by === 'module' ? `del módulo <b>${esc(r.value || '—')}</b> (SISU)` : `del centro <b class="iss-code">${esc(r.value || '—')}</b> (SGA)`;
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
    <h4 class="iss-sub">Abiertas ${where} <span class="iss-low">· ${r.candidates.length}</span></h4>
    ${r.candidates.length
      ? `<div class="iss-recur-list">${r.candidates.map((c) => `<div class="iss-recur-row">${item(c, 'doing', now)}<div class="iss-recur-acts">${family(c)}${action(c)}</div></div>`).join('')}</div>`
      : '<p class="iss-empty">Ninguna otra abierta del mismo problema.</p>'}
    ${canLink ? `<footer class="iss-recur-foot"><button type="button" class="lab-btn" data-recur-none title="${esc(r.note)}">Sin recurrencia</button><small>Deja la nota [RECURRENCIA]: «${esc(r.note)}»</small></footer>` : ''}
    ${r.editable ? '' : '<p class="iss-low">Solo se enlaza en una incidencia de tu mesa.</p>'}`;
};
