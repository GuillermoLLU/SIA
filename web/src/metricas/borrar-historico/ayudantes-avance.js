import { CALCULANDO } from '../compartido/constantes.js';
import { porcentaje, quedaTexto } from '../compartido/ayudantes-avance.js';
import { FASE } from './constantes.js';
import { estimar } from './ayudantes-estimacion.js';

export const avanceDe = (ultimo, { elapsed, faseMs }) => {
  const { s, known } = estimar(ultimo || {}, faseMs);
  return { percent: porcentaje(elapsed, s), left: known ? quedaTexto(s) : CALCULANDO };
};

export const tarjetaHtml = ({ percent, left }) => `
  <div class="mt-load-card" data-marca="tarjeta-del-borrado" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-label="Actualizando las métricas">
    <p class="mt-load-eyebrow">Actualizando las métricas</p>
    <div class="mt-load-figure"><b data-marca="porcentaje-del-borrado">${percent}</b><span>%</span></div>
    <div class="mt-load-bar"><i data-marca="barra-del-borrado" style="width:${percent}%"></i></div>
    <div class="mt-load-now"><b data-marca="fase-del-borrado">${FASE}</b><span data-marca="queda-del-borrado">${left}</span></div>
    <p class="mt-load-detail" data-marca="detalle-del-borrado"></p>
    <ol class="mt-load-steps"><li class="mt-now"><i></i>${FASE}</li></ol>
    <p class="mt-load-note">Mientras tanto, las métricas no se pueden usar: al acabar se abren con los datos nuevos.</p>
  </div>`;
