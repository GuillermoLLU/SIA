import { setTimeout as esperar } from 'node:timers/promises';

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
