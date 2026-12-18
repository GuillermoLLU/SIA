import { comparadorDe, estaLibre, repartoDe } from './ayudantes-cola.js';

export const cola = (issues, cogidas, ahora, regla) => {
  const { entra, orden } = repartoDe(regla);
  return issues.filter((issue) => estaLibre(issue, cogidas) && entra(issue, ahora)).sort(comparadorDe(orden, ahora)).map((issue) => issue.id);
};
