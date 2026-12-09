import { svg } from '../../ui/html.js';

export const ICONOS = {
  issues: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/>'),
  backlog: svg('<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>'),
  metrics: svg('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'),
};
export const TITULOS = { chat: 'Chat', issues: 'Mesa de trabajo', metrics: 'Métricas', backlog: 'Backlog', lab: 'Skills' };
