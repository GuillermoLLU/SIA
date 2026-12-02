import { enganchar } from '../compartido/enganchar.js';
import { mandar } from '../compartido/mandar.js';

export const crearRetomar = ({ abiertos, ponerseAlDia }) => (conexion, abierto) => {
  enganchar(abiertos, conexion, abierto);
  if (abierto.chat) mandar(conexion.ws, { type: 'started', sessionId: abierto.id });
  if (abierto.chat) ponerseAlDia(abierto);
  return abierto;
};
