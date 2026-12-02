import { esc } from '../../ui/html.js';

export const ofertaHtml = (problema) => `<div class="issue-chat-go">
    <button class="lab-btn primary issue-chat-start-go" data-marca="iniciar-resolucion"${problema ? ' disabled' : ''}>Iniciar resolución asistida por IA</button>
    ${problema ? `<p class="issue-chat-hint" data-marca="problema-del-chat-de-la-issue">${esc(problema)}</p>` : ''}
  </div>`;

export const acabadoHtml = (texto) => `<p class="issue-chat-note" data-marca="aviso-del-chat-de-la-issue">${esc(texto)}</p><button class="lab-btn primary" data-marca="iniciar-otra">Iniciar otra resolución asistida</button>`;
