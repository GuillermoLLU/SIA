import { enganchar } from '../compartido/enganchar.js';
import { mandar } from '../compartido/mandar.js';
import { SIN_ACCESO } from './constantes.js';

export const crearReengancharChat = ({ permiso, abiertos, ponerseAlDia }) => async (conexion, { sessionId }) => {
  const { ws, req } = conexion;
  const abierto = abiertos.chats.get(sessionId);
  if (!abierto) return mandar(ws, { type: 'gone' });
  if (!(await permiso(req, abierto.meta.issue ? 'issues' : 'chat'))) return mandar(ws, { type: 'error', message: SIN_ACCESO });
  if (ws.readyState !== ws.OPEN || abiertos.chats.get(sessionId) !== abierto) return;
  enganchar(abiertos, conexion, abierto);
  if (abierto.chat) ponerseAlDia(abierto);
};
