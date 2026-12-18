import { CRITERIO_POR_ID, REPARTOS } from './constantes-criterios.js';

export const estaLibre = (issue, cogidas) => issue.status === 'ASSIGNED' && !issue.assignee && !cogidas.has(issue.id);

const entraCualquiera = () => true;

export const repartoDe = (regla) => REPARTOS.get(regla.kind) ?? { entra: entraCualquiera, orden: regla.criteria.map((id) => CRITERIO_POR_ID.get(id)?.cmp).filter(Boolean) };

export const comparadorDe = (comparadores, ahora) => (a, b) => comparadores.reduce((diferencia, comparar) => diferencia || comparar(a, b, ahora), 0) || a.reported.localeCompare(b.reported);
