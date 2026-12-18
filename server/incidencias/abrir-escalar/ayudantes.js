import { conLasDelEquipo } from '../compartido/notas-del-equipo.js';
import { notasDelMetodo, ultimaDeCada } from '../compartido/notas-del-metodo.js';

export const comprobarEscalar = (issue, delEquipo) => {
  const ultimas = ultimaDeCada(conLasDelEquipo(issue.worklog, delEquipo));
  const notas = notasDelMetodo(issue.priority === 'CRITICAL').map(({ key, label }) => ({ key, label, note: ultimas[key] ?? null }));
  return { notes: notas, missing: notas.filter((nota) => !nota.note).map((nota) => nota.label), analysis: ultimas.analysis ?? null, background: ultimas.background ?? null };
};
