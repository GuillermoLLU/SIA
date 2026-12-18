import { HORA, PLAZO_DEL_RESTO, PLAZO_EN_HORAS } from './constantes.js';

const vencimientoDe = (issue) => new Date(issue.reported).getTime() + (PLAZO_EN_HORAS[issue.priority] ?? PLAZO_DEL_RESTO) * HORA;

export const dentroDeSla = (issue, ahora) => vencimientoDe(issue) > ahora.getTime();

export const fueraDeSla = (issue, ahora) => !dentroDeSla(issue, ahora);

export const porVencimiento = (a, b) => vencimientoDe(a) - vencimientoDe(b);
