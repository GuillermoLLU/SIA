import { once } from 'node:events';

export const noConecta = async (direccion) => {
  const socket = new WebSocket(direccion);
  const suceso = await Promise.race(['open', 'error'].map((nombre) => once(socket, nombre).then(() => nombre)));
  return suceso === 'error';
};
