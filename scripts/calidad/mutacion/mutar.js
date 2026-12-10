import { registerHooks } from 'node:module';
import { validarCarpetas } from '../compartido/carpetas.js';
import { probarCarpetas } from './ayudantes.js';
import { crearGanchos } from './ganchos.js';

export const mutar = async (argv, cwd) => {
  const mutantes = new Map();
  const ganchos = registerHooks(crearGanchos(mutantes));
  try {
    const carpetas = argv.slice(2);
    if (!carpetas.length) throw new Error('Indica al menos una carpeta: la mutación se lanza por feature.');
    return await probarCarpetas(validarCarpetas(carpetas, cwd), cwd, mutantes) ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  } finally {
    ganchos.deregister();
  }
};
