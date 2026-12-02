import timers from 'node:timers/promises';
import { A_DESTIEMPO, ESPERA_MS } from './constantes.js';

const sinRespuesta = async () => {
  await timers.setTimeout(ESPERA_MS, undefined, { ref: false });
  throw new Error(A_DESTIEMPO);
};

const aTiempo = (respuesta) => Promise.race([respuesta, sinRespuesta()]);

export const preguntarCuenta = async (pedir) => {
  await aTiempo(pedir('connect').catch(() => pedir('ping')));
  const cuenta = await aTiempo(pedir('auth.getStatus'));
  const cupos = cuenta?.isAuthenticated ? await aTiempo(pedir('account.getQuota')).catch(() => null) : null;
  return { cuenta, cupos };
};
