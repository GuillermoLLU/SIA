import { COMPROBAR, ENTRAR, ENTRAR_DE_NUEVO, ESCRIBE, FALTA, NO_HA_LLEGADO, NO_VALE, REENVIAR, SIGUE } from './constantes.js';

export const loQueDice = ({ estado, dicho, reenviable }) => {
  if (estado === 'ready') return reenviable ? { texto: SIGUE, acciones: [REENVIAR], detalle: '' } : { texto: ESCRIBE, acciones: [], detalle: '' };
  if (estado === 'logged') return { texto: NO_VALE, acciones: [ENTRAR_DE_NUEVO], detalle: dicho };
  return { texto: `${FALTA}${reenviable ? NO_HA_LLEGADO : ''}`, acciones: [ENTRAR, COMPROBAR], detalle: '' };
};
