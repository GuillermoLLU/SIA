import { conEstado } from '../../shared/con-estado.js';
import { esObjeto } from '../compartido/es-objeto.js';
import { BASE64, CON_OCULTOS, ES_EJECUTABLE, EJECUTABLE, FALTA, MAL_LLEGADO, MAX_IMAGEN, MAX_NOMBRE, NO_ES_IMAGEN, OCULTOS, PESADO, TIPO } from './constantes.js';

export const nombreDe = (cuerpo) => {
  const escrito = String(cuerpo.name ?? '');
  if (OCULTOS.test(escrito)) throw conEstado(400, CON_OCULTOS);
  const nombre = escrito.replaceAll(/[\\/]/g, '_').trim().slice(0, MAX_NOMBRE);
  if (!nombre || typeof cuerpo.data !== 'string' || !cuerpo.data) throw conEstado(400, FALTA);
  if (EJECUTABLE.test(nombre)) throw conEstado(400, ES_EJECUTABLE);
  return nombre;
};

export const contenidoDe = (texto) => {
  if (texto.length % 4 || !BASE64.test(texto)) throw conEstado(400, MAL_LLEGADO);
  const datos = Buffer.from(texto, 'base64');
  if (datos.length > MAX_IMAGEN) throw conEstado(400, PESADO);
  return datos;
};

export const tipoDe = (tipo) => {
  const limpio = typeof tipo === 'string' && TIPO.test(tipo) ? tipo.slice(0, 100) : '';
  if (!limpio.startsWith('image/')) throw conEstado(400, NO_ES_IMAGEN);
  return limpio;
};

export const imagenDe = (cuerpo) => {
  if (!esObjeto(cuerpo)) throw conEstado(400, FALTA);
  const name = nombreDe(cuerpo);
  const data = contenidoDe(cuerpo.data);
  return { name, type: tipoDe(cuerpo.type), data };
};
