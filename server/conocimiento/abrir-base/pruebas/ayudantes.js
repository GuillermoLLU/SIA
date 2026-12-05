import { crearAbrirBase } from '../abrir-base.js';

export const montar = () => {
  const creados = [];
  const buscar = () => {};
  return { creados, buscar, abrir: crearAbrirBase({ createClient: (...argumentos) => { creados.push(argumentos); return { numero: creados.length }; }, fetch: buscar }) };
};
