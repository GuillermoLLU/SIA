import { esc } from '../ui/html.js';
import { FULL, noteQuality } from './quality.js';

export const short = (at) => `${at.slice(8, 10)}/${at.slice(5, 7)} ${at.slice(11, 16)}`;
export const localShort = (iso) => {
  const d = new Date(iso), p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
export const noteMeter = (text, name = 'note') => { const q = noteQuality(text, FULL[name]); return `<div class="rv-meter" data-meter="${name}" data-level="${q.level}" aria-hidden="true"><div class="rv-meter-bar"><i style="width:${q.pct}%"></i></div><span>${q.label}</span></div>`; };
const UNDO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-7.3L3 8"/></svg>';
export const doneMark = ({ at, who, text }, changed = false) => `<button type="button" class="rv-done${changed ? ' changed' : ''}" data-restore-note data-original="${esc(text)}"${changed ? '' : ' disabled'}><span data-done>${CHECK}Se completó el ${short(at)} por ${esc(who)}</span><span data-restore>${UNDO}Restaurar la nota de ${esc(who)}</span></button>`;
export const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
export const MISSING = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const ALERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>';
const notePoint = (n) => `<li class="${n.note ? 'ok' : 'no'}"><i>${n.note ? CHECK : MISSING}</i><span>${n.label}</span><small>${n.note ? `${short(n.note.at)} · ${esc(n.note.who)}` : 'Falta'}</small></li>`;
export const resolveBlocked = (issueId, r, { title = 'Aún no se puede resolver', chat = 'data-resolve-chat' } = {}) => `<div class="rb" role="alertdialog" aria-labelledby="rb-title">
    <div class="rb-head">
      <span class="rb-icon">${ALERT}</span>
      <div>
        <h3 id="rb-title">${title}</h3>
        <p><b>${esc(issueId)}</b></p>
      </div>
    </div>
    <ul class="rb-list">${r.notes.filter((n) => n.key !== 'resolution').map(notePoint).join('')}</ul>
    <footer class="rb-foot">
      <button type="button" class="lab-btn primary" ${chat}>Completar con ayuda de la IA</button>
    </footer>
  </div>`;
export const issueRef = (issueId, link) => (link
  ? `<a class="rv-id" href="${esc(link)}" target="_blank" rel="noopener" title="Abrir el ticket">${esc(issueId)}</a>`
  : `<span class="rv-id">${esc(issueId)}</span>`);
