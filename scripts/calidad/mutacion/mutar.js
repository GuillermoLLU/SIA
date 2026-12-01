import { validarCarpetas } from '../compartido/carpetas.js';
import { NO_DETECTADOS } from './constantes.js';
import { opcionesMutacion } from './opciones.js';

export const mutar = async (argv, cwd, Stryker) => {
  try {
    const carpetas = argv.slice(2);
    if (!carpetas.length) throw new Error('Indica al menos una carpeta: la mutación se lanza por feature.');
    const resultados = await new Stryker(opcionesMutacion(validarCarpetas(carpetas, cwd))).runMutationTest();
    return resultados.some((resultado) => NO_DETECTADOS.has(resultado.status)) ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
};
