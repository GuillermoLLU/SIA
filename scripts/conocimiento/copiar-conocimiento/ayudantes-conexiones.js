import { CLAVE, DIRECCION } from './constantes.js';

export const conexionDe = (entorno, deUrl, deClave) => {
  const { [deUrl]: url = '', [deClave]: clave = '' } = entorno;
  if (!url.trim()) throw new Error(`falta ${deUrl} en el entorno`);
  if (!clave.trim()) throw new Error(`falta ${deClave} en el entorno`);
  if (!DIRECCION.test(url)) throw new Error(`${deUrl} no vale: es la dirección https:// del proyecto, sin ruta`);
  if (!CLAVE.test(clave)) throw new Error(`${deClave} no vale: de 1 a 1000 letras, números o símbolos, sin espacios ni tildes`);
  return { url: url.replace(/\/$/, ''), clave };
};
