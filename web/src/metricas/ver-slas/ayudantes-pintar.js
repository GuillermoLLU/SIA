import { comparar } from './ayudantes-comparar.js';
import { vistaDeSlas } from './ayudantes-vista.js';

export const pintarSlas = (t, filas, selector, filasDe) => (t.m.CMP() ? comparar(t, filas, selector, filasDe) : vistaDeSlas(t, filas, selector, filasDe));
