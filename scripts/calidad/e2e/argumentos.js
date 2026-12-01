import { validarCarpetas } from '../compartido/carpetas.js';
import { globs } from '../compartido/globs.js';
import { PATRON_E2E, RAICES } from './constantes.js';

export const argumentosE2e = (carpetas, cwd) => {
  const lista = validarCarpetas(carpetas, cwd);
  return ['--test', ...globs(lista.length ? lista : RAICES, PATRON_E2E)];
};
