import '../compartido/comparar.css';
import './ver-slas.css';
import { abiertasAhora } from './ayudantes-abiertas.js';
import { pintarSlas } from './ayudantes-pintar.js';
import { selectorDeSlas } from './ayudantes-selector.js';

export const crearPestanaSlas = (t) => (filas) => {
  const ahora = !t.ui.periodOnly && !!t.ui.slaNow, selector = selectorDeSlas(t, ahora);
  return ahora ? abiertasAhora(t, selector) : pintarSlas(t, filas, selector, t.m.rows);
};
