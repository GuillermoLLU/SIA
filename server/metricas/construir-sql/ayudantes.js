import { DIA, PERIODO_NO_VALIDO } from './constantes.js';

const diaValido = (dia) => DIA.test(dia) && new Date(`${dia}T00:00:00Z`).toISOString().slice(0, 10) === dia;

export const diaSiguiente = (dia) => {
  const t = new Date(`${dia}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
};

export const comprobarPeriodo = (desde, hasta) => {
  if (!diaValido(desde) || !diaValido(hasta) || desde > hasta) throw Object.assign(new Error(PERIODO_NO_VALIDO), { status: 400 });
};
