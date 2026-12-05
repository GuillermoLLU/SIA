import { ocupada } from './ayudantes-carga.js';

export const crearCarga = () => {
  const estado = { enMarcha: false, avance: null, cancelador: null };
  return {
    ocupar: (mensaje) => {
      if (estado.enMarcha) throw ocupada(mensaje);
      estado.enMarcha = true;
    },
    avanzar: (avance) => {
      estado.avance = avance;
      return avance;
    },
    avance: () => estado.avance,
    permitirCancelar: () => {
      estado.cancelador = new AbortController();
      return estado.cancelador.signal;
    },
    impedirCancelar: () => {
      estado.cancelador = null;
    },
    cancelar: () => {
      if (!estado.cancelador) return { cancelled: false };
      estado.cancelador.abort();
      return { cancelled: true };
    },
    soltar: () => {
      Object.assign(estado, { enMarcha: false, avance: null, cancelador: null });
    },
  };
};
