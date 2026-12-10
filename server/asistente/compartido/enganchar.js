import { OTRO_DISPOSITIVO } from './constantes.js';

export const enganchar = (abiertos, conexion, abierto) => {
  if (abierto.ws && abierto.ws !== conexion.ws) abierto.ws.close(OTRO_DISPOSITIVO, 'handoff');
  abierto.ws = conexion.ws;
  conexion.abierto = abierto;
  abiertos.contarLista();
};
