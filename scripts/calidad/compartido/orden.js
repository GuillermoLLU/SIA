import { ejecutar } from './ayudantes-orden.js';

export const ejecutarOrden = async (argv, cwd, construir) => {
  try {
    return await ejecutar(construir(argv.slice(2), cwd), cwd);
  } catch (error) {
    console.error(error.message);
    return 2;
  }
};
