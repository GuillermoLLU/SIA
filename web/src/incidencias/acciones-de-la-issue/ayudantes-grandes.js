import { quietud } from '../compartido/ayudantes-fechas.js';
import { CAMPANA, TRASPASAR_GRANDE } from './constantes-iconos.js';
import { NOMBRE } from './constantes.js';

export const reclamarHtml = (issue, ahora) => {
  const q = quietud(issue, ahora);
  return `<button class="iss-big-act primary" data-act="chase">${CAMPANA}<span>Reclamar respuesta</span><em class="iss-big-still ${q.nivel}">${q.texto} sin moverse</em></button>`;
};

export const traspasarHtml = () => `<button class="iss-big-act" data-act="transfer">${TRASPASAR_GRANDE}<span>Traspasar</span></button>`;

export const reasignarHtml = () => `<button class="iss-big-act" data-act="reassign">${TRASPASAR_GRANDE}<span>${NOMBRE.reassign}</span></button>`;
