import { enUnaLinea } from '../compartido/en-una-linea.js';
import { mandar } from '../compartido/mandar.js';
import { destinoDe } from './ayudantes.js';

const alSocket = async (conexion, atiende, mensaje) => {
  try {
    await atiende(conexion, mensaje);
  } catch (error) {
    mandar(conexion.ws, { type: 'error', message: `No se pudo abrir el chat: ${enUnaLinea(error.message)}` });
  }
};

const alChat = async (abierto, atiende, mensaje) => {
  const chat = await abierto.listo;
  if (chat) atiende(chat, mensaje);
};

export const crearRepartir = (atienden) => (conexion, mensaje) => {
  const { type } = mensaje;
  const destino = destinoDe(atienden, conexion, type);
  if (destino === 'socket') alSocket(conexion, atienden.delSocket.get(type), mensaje);
  if (destino === 'chat') alChat(conexion.abierto, atienden.delChat.get(type), mensaje);
};

export const crearSoltar = (abiertos) => (conexion) => {
  const { ws, abierto } = conexion;
  if (abierto?.ws !== ws) return;
  abierto.ws = null;
  abiertos.contarLista();
};
