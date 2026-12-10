import timers from 'node:timers/promises';
import { enUnaLinea } from '../compartido/en-una-linea.js';
import { motivoDe } from '../compartido/motivo.js';
import { A_DESTIEMPO, PLAZO_MS, PROBLEMA } from './constantes.js';

export const aTiempo = (espera) => Promise.race([espera, timers.setTimeout(PLAZO_MS, undefined, { ref: false }).then(() => {
  throw new Error(A_DESTIEMPO);
})]);

export const vigilar = (proceso) => {
  proceso.stdin.on('error', () => {});
  proceso.on('error', (error) => console.warn(`[sia] chat de Copilot: ${motivoDe(error)}`));
  proceso.stderr.on('data', (trozo) => {
    const dicho = `${trozo}`.trim();
    if (PROBLEMA.test(dicho)) console.warn(`[sia] copilot: ${enUnaLinea(dicho)}`);
  });
};

export const cerrar = (proceso) => {
  proceso.stdin.end();
  proceso.kill();
};
