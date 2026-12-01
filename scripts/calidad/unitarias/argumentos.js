import { validarCarpetas } from '../compartido/carpetas.js';
import { globs } from '../compartido/globs.js';
import { PATRON_UNITARIAS, SIN_ESTILOS } from '../compartido/constantes.js';
import { RAICES } from './constantes.js';

export const argumentosUnitarias = (carpetas, cwd) => {
  const lista = validarCarpetas(carpetas, cwd);
  return ['--import', SIN_ESTILOS, '--test', ...globs(lista.length ? lista : RAICES, PATRON_UNITARIAS)];
};
