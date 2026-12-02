import { CANCELADA, ESPERA_DEL_CODIGO_MS, SIN_CODIGO, SIN_ENTRADA } from './constantes.js';
import { entradaNueva } from './entrada-nueva.js';
import { motivoDe } from './motivo.js';

const espera = () => new Promise((listo) => {
  setTimeout(listo, ESPERA_DEL_CODIGO_MS).unref();
});

export const crearEntrada = ({ lanzar, alEntrar }) => {
  let actual = null;
  const comoVa = () => actual?.comoVa() ?? SIN_ENTRADA;
  return {
    comoVa,
    arrancar: async () => {
      try {
        if (!comoVa().running) actual = entradaNueva({ lanzar, alEntrar });
      } catch (error) {
        return { ...SIN_ENTRADA, error: motivoDe(error) };
      }
      await Promise.race([actual.conCodigo, espera()]);
      if (!comoVa().code) actual.acabar({ error: SIN_CODIGO });
      return comoVa();
    },
    cancelar: () => {
      actual?.acabar({ error: CANCELADA });
      return comoVa();
    },
  };
};
