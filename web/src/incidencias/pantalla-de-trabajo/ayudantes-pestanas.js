import { SEGUIMIENTO } from './constantes.js';

export const ensenarPestana = (p, clave) => {
  p.estado.pestana = clave;
  p.raiz.querySelectorAll('[data-wtab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.wtab === clave)));
  p.raiz.querySelectorAll('[data-wpanel]').forEach((panel) => { panel.hidden = panel.dataset.wpanel !== clave; });
  if (clave === SEGUIMIENTO) p.alEnsenarSeguimiento();
};
