import { setTimeout as esperar } from 'node:timers/promises';
import { fotoCon, issue, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaTraspasarVarias } from '../rutas.js';

export const servirCon = (t, platform) => servirComo(t, rutaTraspasarVarias({ foto: fotoCon(t, [issue('INC1'), issue('INC2', { sisu: true })]), platform }));

export const lenta = (respuesta) => async () => {
  await esperar(30);
  return respuesta;
};

export const pedirYCortar = async (url, cuerpo, cortarCuando) => {
  const control = new AbortController();
  const peticion = fetch(url, { method: 'POST', body: JSON.stringify(cuerpo), signal: control.signal }).catch((error) => error.name);
  while (!cortarCuando()) await esperar(5);
  control.abort();
  return peticion;
};

export const esperarA = async (condicion) => {
  while (!condicion()) await esperar(5);
};
