import { lista } from './ayudantes.js';
import { DIRECCION, ID_DE_PROYECTO, VISIBLE } from './constantes.js';

export const conexionDelChat = ({ SIA_SUPABASE_URL: url, SIA_SUPABASE_KEY: clave = '', SIA_ACCESS_TOKENS: tokens = '', SIA_ALLOWED_PROJECTS: proyectos = '' }) => {
  const cabecera = lista(tokens, VISIBLE).join(',');
  return {
    acceso: DIRECCION.test(url) && VISIBLE.test(clave) ? { url, clave, headers: cabecera ? { 'x-sia-tokens': cabecera } : {} } : null,
    proyectos: lista(proyectos, ID_DE_PROYECTO).map(Number),
  };
};
