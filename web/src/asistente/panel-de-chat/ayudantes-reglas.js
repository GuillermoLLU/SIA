import { ECHADO, TOMADO } from './constantes.js';

export const seQuedaSinChat = ({ lanzado, remoto, abriendo }) => lanzado && (!remoto || abriendo);

export const admiteOrdenes = ({ hayConversacion, muerto, abierta }) => hayConversacion && !muerto && abierta;

const sinEnlace = ({ lanzado, remoto, muerto }) => {
  if (!lanzado) return remoto ? 'perdido' : 'caido';
  if (!remoto) return 'sin-arrancar';
  return muerto ? 'muerto' : 'perdido';
};

export const alCaerQueda = (panel, codigo) => (codigo === TOMADO ? 'tomado' : sinEnlace(panel));

export const estaEchado = (codigo) => codigo === ECHADO;

export const estadoDe = ({ remoto, lanzado, pasivo, perdido, abriendo, caido, muerto }) => ({ remoto, lanzado, pasivo, perdido, abriendo, caido, muerto });
