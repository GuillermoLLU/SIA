import { enganchar } from '../compartido/enganchar.js';
import { mandar } from '../compartido/mandar.js';
import { abiertoNuevo, elegir, modoDe } from './ayudantes.js';
import { crearAlEstarListo, crearAlNoArrancar } from './ayudantes-arranque.js';
import { salidasDe } from './ayudantes-salidas.js';
import { SIN_COPILOT } from './constantes.js';

export const crearLanzarChat = ({ instalado, base, proyectosVisibles, servidor, entorno, carpeta, arrancar, enviar, ponerseAlDia, abiertos, nuevoId, registrar }) => {
  let ultimo = 0;
  const alEstarListo = crearAlEstarListo({ abiertos, enviar, ponerseAlDia, registrar });
  const alNoArrancar = crearAlNoArrancar(abiertos);
  return async (conexion, { conocimiento, proyectos, issue, primero }) => {
    if (!instalado()) return mandar(conexion.ws, SIN_COPILOT);
    const enUso = base();
    const visibles = await proyectosVisibles(enUso);
    if (conexion.ws.readyState !== conexion.ws.OPEN) return null;
    const modo = modoDe(conocimiento);
    const mcp = servidor(elegir(visibles.map(({ id }) => id), proyectos), enUso);
    const { env, args: argumentos } = entorno();
    const cwd = carpeta(modo, enUso);
    ultimo += 1;
    const abierto = abiertoNuevo({ id: `s${ultimo}`, modo, issue });
    abiertos.chats.set(abierto.id, abierto);
    abierto.listo = arrancar({ argumentos, cwd, env, mcp, sessionId: nuevoId(), ...salidasDe(abiertos, abierto, registrar) }).then((chat) => alEstarListo(abierto, chat, primero), (error) => alNoArrancar(abierto, error));
    mandar(conexion.ws, { type: 'starting', sessionId: abierto.id });
    enganchar(abiertos, conexion, abierto);
    return abierto.listo;
  };
};
