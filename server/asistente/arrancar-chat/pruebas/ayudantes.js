import { procesoFalso } from '../../compartido/pruebas/ayudantes.js';
import { crearArrancarChat } from '../arrancar-chat.js';
import { crearConexion } from '../conexion.js';
import { crearLector, trama } from '../tramas.js';
import { CONTESTA } from './constantes.js';

export const leer = (trozos) => {
  const llegados = [];
  const lector = crearLector((mensaje) => llegados.push(mensaje));
  for (const trozo of trozos) lector(Buffer.from(trozo));
  return llegados;
};

export const conConexion = () => {
  const proceso = procesoFalso();
  const llegados = [];
  return { proceso, llegados, conexion: crearConexion(proceso, (mensaje) => llegados.push(mensaje)), llega: (mensaje) => proceso.stdout.emit('data', trama(mensaje)) };
};

const respuestaA = (respuesta) => (respuesta instanceof Error ? { error: { message: respuesta.message } } : { result: respuesta ?? {} });

const copilotQueContesta = (contesta) => {
  const proceso = procesoFalso();
  const pedidos = [];
  const llega = (mensaje) => proceso.stdout.emit('data', trama(mensaje));
  const contestar = ({ id, method, params }) => {
    if (!method) return;
    pedidos.push([method, params]);
    const respuesta = { ...CONTESTA, ...contesta }[method];
    if (respuesta !== null) llega({ id, ...respuestaA(respuesta) });
  };
  const lector = crearLector((mensaje) => queueMicrotask(() => contestar(mensaje)));
  proceso.stdin.write = (tramas) => {
    proceso.escrito.push(tramas);
    lector(tramas);
  };
  proceso.stdin.end = () => {
    proceso.sinEntrada = true;
  };
  return { proceso, pedidos, llega };
};

export const arrancar = (contesta = {}, { atienden = [], ...opciones } = {}) => {
  const copilot = copilotQueContesta(contesta);
  const lanzados = [];
  const cerrados = [];
  const spawn = (...todo) => {
    lanzados.push(todo);
    return copilot.proceso;
  };
  const corte = new AbortController();
  const arrancarChat = crearArrancarChat({ orden: (args) => ({ cmd: 'copilot', args }), spawn, atienden });
  const chat = arrancarChat({ argumentos: ['--bash-env', 'on'], cwd: '/ws', env: { A: '1' }, sessionId: 'S1', mcp: null, senal: corte.signal, mandar: () => {}, alCambiar: () => {}, alCerrar: () => cerrados.push('cerrado'), ...opciones });
  return { ...copilot, lanzados, cerrados, chat, cortar: () => corte.abort() };
};

export const conRespuestas = (chat, respuestas) => {
  const pedidos = [];
  const pedir = async (metodo, datos) => {
    pedidos.push([metodo, datos]);
    const respuesta = respuestas[metodo];
    if (respuesta instanceof Error) throw respuesta;
    return respuesta;
  };
  return { chat: Object.assign(chat, { pedir }), pedidos };
};
