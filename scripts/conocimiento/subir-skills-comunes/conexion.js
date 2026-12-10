import { CLAVE, DIRECCION } from './constantes.js';

export const conexionDe = ({ SIA_SUPABASE_URL: url = '', SIA_SUPABASE_KEY: clave = '' }) => {
  if (!url.trim()) throw new Error('falta SIA_SUPABASE_URL en el entorno');
  if (!clave.trim()) throw new Error('falta SIA_SUPABASE_KEY en el entorno');
  if (!DIRECCION.test(url)) throw new Error('SIA_SUPABASE_URL no vale: es la dirección https:// del proyecto, sin ruta');
  if (!CLAVE.test(clave)) throw new Error('SIA_SUPABASE_KEY no vale: de 1 a 1000 letras, números o símbolos, sin espacios ni tildes');
  return { url, clave };
};
