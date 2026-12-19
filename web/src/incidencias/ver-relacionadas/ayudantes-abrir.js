import { ABRIR, QUITAR } from './constantes.js';

export const alDobleClic = (r, e) => {
  const nodo = e.target.closest(ABRIR);
  if (!nodo || r.abriendo || e.target.closest(QUITAR)) return;
  r.abriendo = r.abrir(nodo.dataset.abrir).catch((err) => r.avisarDelFallo(err.message)).finally(() => { r.abriendo = null; });
};
