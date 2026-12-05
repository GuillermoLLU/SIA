import { DIAS_PARA_VIEJA } from '../compartido/constantes-reglas.js';
import { DIA } from '../compartido/constantes-tiempo.js';

export const fueraDePlazo = (m) => (i) => {
  const plazo = m.SLA[m.C.pr[i]];
  return m.C.ip[i] < 0 && plazo >= 0 && m.SNAP - m.C.rep[i] > plazo;
};

export const antigua = (m) => (i) => m.SNAP - m.C.rep[i] > DIAS_PARA_VIEJA * DIA;
