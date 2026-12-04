import { esc } from '../ui/html.js';
import { whenLabel, newestFirst } from './format.js';

const WORK_TABS = [
  { key: 'detail', label: 'Detalle' },
  { key: 'notes', label: 'Seguimiento' },
  { key: 'related', label: 'Relacionadas' },
];

// Las notas de trabajo de Remedy (worklog de la foto) en tarjetas: quién,
// cuándo y qué, la más reciente arriba y abierta; el resto, plegadas con su
// primera línea. La usa el panel del Backlog (en la issue van en Notas). Sin la
// columna en la foto (cargada antes de leerla), se pide un CSV nuevo.
export const firstLine = (text) => { const l = String(text).trim().split('\n')[0]; return l.length > 90 ? `${l.slice(0, 90)}…` : l; };
export const worklogHtml = (worklog, now = new Date()) => {
  if (!worklog) return '<p class="iss-empty">La foto cargada no trae las notas de Remedy: carga un CSV nuevo de la consulta.</p>';
  if (!worklog.length) return '<p class="iss-empty">Sin notas de trabajo en Remedy.</p>';
  return `<div class="iss-wl">${newestFirst(worklog).map((n, k) => `<details class="iss-wl-card"${k === 0 ? ' open' : ''}>
      <summary><b>${esc(n.who)}</b><span class="iss-wl-peek">${esc(firstLine(n.text))}</span><time>${whenLabel(n.at, now)}</time></summary>
      <p>${esc(n.text)}</p>
    </details>`).join('')}</div>`;
};

const EXPAND = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';

export const workScreen = ({ issue: i, sameCenter, tab = 'detail', pestana, seguimiento, barra, datos, detalle, relacionadas, cabecera, grandes }) => `<div class="iss-page iss-work-page">
  <header class="iss-work-h">
    <button class="lab-btn primary" data-back>Volver al panel</button>
    <h2 title="${esc(i.text)}">${esc(i.text)}</h2>
    ${cabecera}
  </header>

  <div class="iss-work">
    <section class="iss-card iss-work-main">
      <div class="iss-wtabs" role="tablist">
        ${WORK_TABS.map((t) => `<button role="tab" data-wtab="${t.key}" aria-selected="${t.key === tab}">${t.key === 'notes' ? pestana : t.label}${t.key === 'related' && sameCenter.length ? `<span>${sameCenter.length}</span>` : ''}</button>`).join('')}
      </div>

      <div class="iss-wpanel" data-wpanel="detail"${tab === 'detail' ? '' : ' hidden'}>
        ${detalle}
      </div>

      <div class="iss-wpanel nt-panel" data-wpanel="notes"${tab === 'notes' ? '' : ' hidden'}>
        ${seguimiento}
        ${barra}
      </div>
      <div class="iss-wpanel" data-wpanel="related"${tab === 'related' ? '' : ' hidden'}>
        ${relacionadas}
      </div>

    </section>

    <div class="iss-side">
    ${datos}
    ${i.status === 'PENDING' ? grandes : `<aside class="iss-card iss-chat" aria-label="Resolución asistida por IA">
      <button type="button" class="iss-chat-expand" data-chat-expand title="Ampliar el chat" aria-label="Ampliar el chat">${EXPAND}</button>
      <div class="iss-chat-body"></div>
    </aside>`}
    </div>
  </div>
</div>`;
