import { comparadorDe, estaLibre } from './ayudantes-cola.js';

export const cola = (issues, cogidas, ahora, criterios) => issues.filter((issue) => estaLibre(issue, cogidas)).sort(comparadorDe(criterios, ahora)).map((issue) => issue.id);
