import { clavesPendientes } from './ayudantes.js';
import { estadosDePrueba } from './ayudantes-fichero.js';
import { CADA_MS } from './constantes.js';

export const vigilarLosJira = ({ foto, fichero }) => {
  const visto = { estados: new Map(), mirado: null };
  const mirar = () => Object.assign(visto, { estados: estadosDePrueba(fichero, clavesPendientes(foto.leer().issues)), mirado: new Date().toISOString() });
  mirar();
  setInterval(mirar, CADA_MS).unref();
  return { mirar, visto };
};
