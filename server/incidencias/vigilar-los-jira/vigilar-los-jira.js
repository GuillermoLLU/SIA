import { clavesPendientes, conJira, estadosDe } from './ayudantes.js';
import { estadosDePrueba } from './ayudantes-fichero.js';
import { CADA_MS, SOLO_EL_ESTADO } from './constantes.js';

export const vigilarLosJira = ({ foto, fichero, jira, configuracion, registrar }) => {
  const visto = { estados: new Map(), mirado: null };
  const estados = async (claves) => {
    if (!claves.length) return new Map();
    if (!conJira(configuracion())) return estadosDePrueba(fichero, claves);
    return estadosDe(claves, (await jira.tickets(claves, SOLO_EL_ESTADO)).found);
  };
  const mirarYa = async () => {
    try {
      await foto.alDia();
      visto.estados = await estados(clavesPendientes(foto.leer().issues));
      visto.mirado = new Date().toISOString();
    } catch (error) {
      registrar(`[sia] no se pudo mirar Jira: ${error.message}`);
    }
    return visto;
  };
  // Dos a la vez (el reloj y Refrescar) esperan a la misma. Se suelta con finally, que va siempre después de guardarla:
  // soltarla dentro dejaría guardada una ya acabada (una sin claves acaba sin esperar) y no se volvería a mirar nunca.
  let enCurso = null;
  const mirar = () => {
    enCurso ??= mirarYa().finally(() => { enCurso = null; });
    return enCurso;
  };
  mirar();
  setInterval(mirar, CADA_MS).unref();
  return { mirar, visto };
};
