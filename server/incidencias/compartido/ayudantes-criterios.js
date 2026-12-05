import { CRITICIDAD } from './constantes.js';

const mesDe = (fecha) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;

export const tramoDelMes = (issue, ahora) => {
  const mes = issue.reported.slice(0, 7);
  if (mes === mesDe(ahora)) return 0;
  return mes === mesDe(new Date(ahora.getFullYear(), ahora.getMonth() - 1)) ? 1 : 2;
};

const primeroLaQueMas = (puntos, a, b) => puntos(b) - puntos(a);

export const lasRecientes = (a, b, ahora) => primeroLaQueMas((issue) => (tramoDelMes(issue, ahora) < 2 ? 1 : 0), a, b);

export const lasPriorizadas = (a, b) => primeroLaQueMas((issue) => (issue.prio ? 1 : 0), a, b);

export const porMesDeAlta = (a, b, ahora) => tramoDelMes(a, ahora) - tramoDelMes(b, ahora);

export const porCriticidad = (a, b) => primeroLaQueMas((issue) => CRITICIDAD[issue.priority] || 0, a, b);

export const lasDe = (criticidad) => (a, b) => primeroLaQueMas((issue) => (issue.priority === criticidad ? 1 : 0), a, b);

export const lasAntiguas = (a, b) => a.reported.localeCompare(b.reported);

export const lasDeSisu = (a, b) => primeroLaQueMas((issue) => (issue.sisu ? 1 : 0), a, b);

export const lasDeSga = (a, b) => primeroLaQueMas((issue) => (issue.sisu ? 0 : 1), a, b);
