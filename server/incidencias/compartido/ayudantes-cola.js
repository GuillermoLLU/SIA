import { CRITERIO_POR_ID } from './constantes-criterios.js';

export const estaLibre = (issue, cogidas) => issue.status === 'ASSIGNED' && !issue.assignee && !cogidas.has(issue.id);

export const comparadorDe = (criterios, ahora) => {
  const comparadores = criterios.map((id) => CRITERIO_POR_ID.get(id)?.cmp).filter(Boolean);
  return (a, b) => comparadores.reduce((diferencia, comparar) => diferencia || comparar(a, b, ahora), 0) || a.reported.localeCompare(b.reported);
};
