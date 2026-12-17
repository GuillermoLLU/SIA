import { MODO_PROGRAMABLE } from '../compartido/constantes.js';
import { aTiempo, cerrar, vigilar } from './ayudantes.js';
import { chatNuevo } from './chat-nuevo.js';
import { crearConexion } from './conexion.js';
import { preparar } from './preparar.js';
import { repartir } from './repartir.js';

export const crearArrancarChat = ({ orden, spawn, atienden }) => async ({ argumentos, cwd, env, sessionId, mcp, senal, mandar, alCambiar, alCerrar }) => {
  const { cmd, args } = orden([...MODO_PROGRAMABLE, ...argumentos]);
  const proceso = spawn(cmd, args, { cwd, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  const chat = chatNuevo({ sessionId, mandar, alCambiar });
  vigilar(proceso);
  Object.assign(chat, crearConexion(proceso, (mensaje) => repartir(chat, mensaje, atienden)), { pid: proceso.pid });
  senal.addEventListener('abort', () => cerrar(proceso));
  try {
    await aTiempo(preparar(chat, { cwd, mcp }));
  } catch (error) {
    cerrar(proceso);
    throw error;
  }
  chat.cerrado.then(alCerrar);
  return chat;
};
