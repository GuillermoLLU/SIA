import { delEquipo } from './ayudantes-equipo.js';
import { VISIBLES } from './constantes-notas.js';

export const conLasDelEquipo = (worklog, filas) => [...(worklog ?? []), ...filas.filter((fila) => fila.tag && VISIBLES.includes(fila.visibility)).map(delEquipo)]
  .sort((a, b) => a.at.localeCompare(b.at));
