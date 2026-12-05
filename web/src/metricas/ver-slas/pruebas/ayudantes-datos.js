import { SNAP } from './constantes.js';

const repetir = (trozos, valor) => trozos.flatMap((t) => Array(t[2]).fill(valor(t)));

export const columnasDe = (trozos) => ({
  pr: repetir(trozos, (t) => t[0]), ip: repetir(trozos, (t) => t[3]), ab: repetir(trozos, (t) => (t[3] < 0 ? 1 : 0)), rep: repetir(trozos, (t) => (t[3] < 0 ? SNAP - 5 : 100)),
  me: repetir(trozos, (t) => t[4]), mo: repetir(trozos, (t) => t[5]), tu: repetir(trozos, () => 0), we: repetir(trozos, () => 0), es: repetir(trozos, () => 0),
  ro: repetir(trozos, () => 0), bo: repetir(trozos, () => 0), tj: repetir(trozos, () => 0), su: repetir(trozos, () => 'Caso'),
});

export const ladoDe = (trozos) => repetir(trozos, (t) => t[1]);

export const filasDe = (trozos) => ladoDe(trozos).map((_, i) => i);
