import { abiertosFalsos } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearReengancharChat } from '../reenganchar-chat.js';

export const conReenganchar = (chats, permitir = () => true) => {
  const { abiertos } = abiertosFalsos(...chats);
  const vistas = [];
  const puestos = [];
  const peticiones = [];
  const permiso = async (req, vista) => {
    vistas.push(vista);
    peticiones.push(req);
    return permitir();
  };
  return { abiertos, vistas, peticiones, puestos, reenganchar: crearReengancharChat({ permiso, abiertos, ponerseAlDia: ({ id }) => puestos.push(id) }) };
};
