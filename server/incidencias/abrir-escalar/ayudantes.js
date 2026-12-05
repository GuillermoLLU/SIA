import { notasDelMetodo, ultimaDeCada } from '../compartido/notas-del-metodo.js';

export const comprobarEscalar = (issue) => {
  const ultimas = ultimaDeCada(issue.worklog);
  const notas = notasDelMetodo(issue.priority === 'CRITICAL').map(({ key, label }) => ({ key, label, note: ultimas[key] ?? null }));
  return { notes: notas, missing: notas.filter((nota) => !nota.note).map((nota) => nota.label), analysis: ultimas.analysis ?? null, background: ultimas.background ?? null };
};
