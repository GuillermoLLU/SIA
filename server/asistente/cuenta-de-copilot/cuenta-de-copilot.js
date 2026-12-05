import { verCuenta } from './ayudantes-cuenta.js';

export const crearCuentaDeCopilot = (lanzar) => {
  let enCurso = null;
  return () => {
    enCurso ??= verCuenta(lanzar).finally(() => {
      enCurso = null;
    });
    return enCurso;
  };
};
