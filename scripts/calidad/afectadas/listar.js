import { FORMA_BASE } from './constantes.js';
import { ficherosCambiados } from './ayudantes.js';
import { carpetasAfectadas } from './carpetas.js';

export const listarAfectadas = (argv, cwd) => {
  try {
    const base = argv[2] ?? '';
    if (!FORMA_BASE.test(base)) throw new Error(`Indica la rama o el commit base: letras, números, «_», «.», «/», «~», «^» y «-», sin empezar por «-», hasta 200 caracteres. Llegó ${JSON.stringify(base)}.`);
    console.log(carpetasAfectadas(ficherosCambiados(base, cwd), cwd).join(' '));
    return 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
};
