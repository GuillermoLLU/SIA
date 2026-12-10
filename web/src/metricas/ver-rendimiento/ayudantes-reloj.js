import { minutosDeTrabajo } from './ayudantes-horario.js';

export const relojDe = (m) => {
  const dow0 = new Date(m.BASE).getUTCDay();
  return (i, a, b) => (m.DIMS.ss.get(i) === 0 ? minutosDeTrabajo(a, b, dow0) : Math.max(b - a, 0));
};
