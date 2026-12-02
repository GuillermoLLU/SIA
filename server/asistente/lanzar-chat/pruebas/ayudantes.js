import { abiertosFalsos, conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearLanzarChat } from '../lanzar-chat.js';
import { BASE, PEDIDO } from './constantes.js';

export const conLanzar = ({ chat = Promise.withResolvers().promise, ...dependencias } = {}) => {
  const { abiertos, listas } = abiertosFalsos();
  const pasos = [];
  const lanzados = [];
  const registro = [];
  const basesVistas = [];
  const lanzar = crearLanzarChat({
    abiertos,
    instalado: () => true,
    base: () => BASE,
    proyectosVisibles: async (base) => {
      basesVistas.push(base);
      return [{ id: 1 }, { id: 2 }];
    },
    servidor: (proyectos, base) => ({ proyectos, base: base?.id }),
    entorno: () => ({ env: { A: '1' }, args: ['--bash-env', 'on'] }),
    carpeta: (modo, base) => `/ws/${base?.id}/${modo}`,
    arrancar: (opciones) => {
      lanzados.push(opciones);
      return chat;
    },
    enviar: (...dicho) => pasos.push(['enviar', ...dicho]),
    ponerseAlDia: ({ id }) => pasos.push(['al día', id]),
    nuevoId: () => 'U-1',
    registrar: (linea) => registro.push(linea),
    ...dependencias,
  });
  const conexion = conexionFalsa();
  return { abiertos, listas, pasos, lanzados, registro, basesVistas, conexion, lanzar: (pedido = {}) => lanzar(conexion, { ...PEDIDO, ...pedido }) };
};
