import { lanzadorFalso } from '../../compartido/pruebas/ayudantes.js';
import { crearLector, linea } from '../lineas.js';

export const leer = (trozos) => {
  const llegados = [];
  const lector = crearLector((mensaje) => llegados.push(mensaje));
  for (const trozo of trozos) lector(trozo);
  return llegados;
};

export const copilotQueContesta = (respuestas) => {
  const { lanzar, procesos } = lanzadorFalso();
  const pedidos = [];
  const contestar = (proceso, { id, method, params }) => {
    pedidos.push([method, params]);
    const respuesta = respuestas[method];
    if (respuesta !== undefined) proceso.stdout.emit('data', linea({ id, ...respuesta }));
  };
  return {
    pedidos,
    procesos,
    lanzar: (argumentos) => {
      const proceso = lanzar(argumentos);
      proceso.stdin.write = crearLector((mensaje) => queueMicrotask(() => contestar(proceso, mensaje)));
      return proceso;
    },
  };
};

export const respuestaMuda = () => ({ writeHead: () => {}, end: () => {} });
