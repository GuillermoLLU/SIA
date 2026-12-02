import { abiertosFalsos } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearReengancharChat } from '../reenganchar-chat.js';

export const conReenganchar = (chats, permitir = () => true) => {
  const { abiertos } = abiertosFalsos(...chats);
  const vistas = [];
  const puestos = [];
  const permiso = async (_, vista) => {
    vistas.push(vista);
    return permitir();
  };
  return { abiertos, vistas, puestos, reenganchar: crearReengancharChat({ permiso, abiertos, ponerseAlDia: ({ id }) => puestos.push(id) }) };
};
