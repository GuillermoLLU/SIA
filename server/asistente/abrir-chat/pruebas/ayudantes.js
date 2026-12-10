import { crearAbrirChat } from '../abrir-chat.js';

export const conAbrir = () => {
  const lanzados = [];
  const lanzar = (conexion, datos) => {
    lanzados.push([Boolean(conexion.ws), datos]);
    return 'chat';
  };
  return { lanzados, abrir: crearAbrirChat({ permiso: async () => true, lanzar }) };
};
