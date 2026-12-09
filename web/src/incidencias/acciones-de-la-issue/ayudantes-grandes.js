import { quietud } from './ayudantes-reglas.js';
import { esc } from '../../ui/html.js';
import { CAMPANA, LUPA, REABRIR, TRASPASAR_GRANDE } from './constantes-iconos.js';
import { NOMBRE } from './constantes.js';

export const reclamarHtml = (issue, ahora) => {
  const q = quietud(issue, ahora);
  return `<button class="iss-big-act primary" data-act="chase">${CAMPANA}<span>Reclamar respuesta</span><em class="iss-big-still ${q.nivel}">${q.texto} sin moverse</em></button>`;
};

// con el Jira de su escalado resuelto: el diagnóstico (la causa) y reabrirlo, si la solución no convence
export const diagnosticarHtml = (issue) => `<button class="iss-big-act primary" data-act="diagnose">${LUPA}<span>Establecer diagnóstico</span><em class="iss-big-still ok">${esc(issue.jira.key)} resuelto</em></button>`;
export const reabrirHtml = () => `<button class="iss-big-act" data-act="reopen">${REABRIR}<span>Reabrir escalado</span></button>`;

export const traspasarHtml = () => `<button class="iss-big-act" data-act="transfer">${TRASPASAR_GRANDE}<span>Traspasar</span></button>`;

export const reasignarHtml = () => `<button class="iss-big-act" data-act="reassign">${TRASPASAR_GRANDE}<span>${NOMBRE.reassign}</span></button>`;
