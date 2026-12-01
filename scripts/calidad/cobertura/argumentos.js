import { validarCarpetas } from '../compartido/carpetas.js';
import { globs } from '../compartido/globs.js';
import { PATRON_UNITARIAS, SIN_ESTILOS } from '../compartido/constantes.js';
import { EXCLUSIONES, PATRON_E2E, UMBRALES } from './constantes.js';

export const argumentosCobertura = (carpetas, cwd) => {
  if (!carpetas.length) throw new Error('Indica al menos una carpeta: la cobertura se mide por feature.');
  const lista = validarCarpetas(carpetas, cwd);
  return [
    '--import',
    SIN_ESTILOS,
    '--test',
    '--experimental-test-coverage',
    ...lista.map((carpeta) => `--test-coverage-include=${carpeta}/**`),
    ...EXCLUSIONES.map((exclusion) => `--test-coverage-exclude=${exclusion}`),
    ...UMBRALES,
    ...globs(lista, PATRON_UNITARIAS),
    ...globs(lista, PATRON_E2E),
  ];
};
