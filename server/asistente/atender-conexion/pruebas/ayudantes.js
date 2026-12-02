import { EventEmitter } from 'node:events';
import { abiertosFalsos, socketFalso } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearAtenderConexion } from '../atender-conexion.js';

export const conConexion = ({ bloqueado = false, chats = [], alSocket = () => {} } = {}) => {
  const pasos = [];
  const { abiertos, listas } = abiertosFalsos(...chats);
  const estado = {};
  const ws = Object.assign(new EventEmitter(), socketFalso());
  const atender = crearAtenderConexion({
    abiertos,
    bloqueado: () => bloqueado,
    saludar: (conexion) => {
      estado.conexion = conexion;
      pasos.push(['saludar']);
    },
    delSocket: new Map([['start', (conexion, mensaje) => {
      pasos.push(['start', conexion === estado.conexion, mensaje]);
      return alSocket();
    }]]),
    delChat: new Map([['say', (chat, mensaje) => pasos.push(['say', chat, mensaje])]]),
  });
  atender(ws, { url: '/' });
  return { pasos, listas, ws, enganchado: (abierto) => Object.assign(estado.conexion, { abierto }), llega: (texto) => ws.emit('message', Buffer.from(texto)) };
};
