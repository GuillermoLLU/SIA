import { lanzadorFalso } from '../../compartido/pruebas/ayudantes.js';
import { estadoDe } from '../reglas.js';
import { crearLector, trama } from '../tramas.js';
import { AHORA, ANA } from './constantes.js';

export const leer = (trozos) => {
  const llegados = [];
  const lector = crearLector((mensaje) => llegados.push(mensaje));
  for (const trozo of trozos) lector(Buffer.from(trozo));
  return llegados;
};

export const copilotQueContesta = (respuestas) => {
  const { lanzar, procesos } = lanzadorFalso();
  const pedidos = [];
  const contestar = (proceso, { id, method }) => {
    pedidos.push(method);
    const respuesta = respuestas[method];
    if (respuesta !== undefined) proceso.stdout.emit('data', trama({ id, ...respuesta }));
  };
  return {
    pedidos,
    procesos,
    lanzar: (argumentos) => {
      const proceso = lanzar(argumentos);
      const lector = crearLector((mensaje) => queueMicrotask(() => contestar(proceso, mensaje)));
      proceso.stdin.write = lector;
      return proceso;
    },
  };
};

export const usoDe = (chat, premium) => estadoDe(ANA, { quotaSnapshots: { chat, premium_interactions: premium } }, AHORA).usage;
