import { prefersReducedMotion } from '../../ui/dom.js';
import { DURACION_DEL_TITULO, ENTRADA_DEL_TITULO } from './constantes.js';

export const pintarLaCabecera = ({ titulo, flecha }, cabecera) => {
  flecha.hidden = !cabecera.volver;
  if (titulo.textContent === cabecera.titulo) return;
  titulo.textContent = cabecera.titulo;
  if (!prefersReducedMotion()) titulo.animate(ENTRADA_DEL_TITULO, DURACION_DEL_TITULO);
};
