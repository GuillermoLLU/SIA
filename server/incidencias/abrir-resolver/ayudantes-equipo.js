import { VISIBLES } from './constantes.js';

export const alMinutoLocal = (instante) => new Date(instante).toLocaleString('sv-SE').slice(0, 16);

export const delEquipo = (fila) => ({ at: alMinutoLocal(fila.created_at), who: fila.author_name ?? '', text: `[${fila.tag}] ${fila.body}` });

export const conLasDelEquipo = (worklog, filas) => [...(worklog ?? []), ...filas.filter((fila) => fila.tag && VISIBLES.includes(fila.visibility)).map(delEquipo)]
  .sort((a, b) => a.at.localeCompare(b.at));
