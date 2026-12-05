import { conEstado } from '../../shared/con-estado.js';
import { esObjeto } from '../compartido/es-objeto.js';
import { BASE64, CON_OCULTOS, ES_EJECUTABLE, EJECUTABLE, FALTA, FIRMAS, MAL_LLEGADO, MAX_IMAGEN, MAX_NOMBRE, MIRAR_SVG, NO_ES_IMAGEN, NO_SE_VE, OCULTOS, PESADO, SVG, TIPO } from './constantes.js';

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

const conFirma = (datos, { en, hex }) => datos.subarray(en, en + hex.length / 2).toString('hex') === hex;

export const esImagen = (datos) => FIRMAS.some((firma) => conFirma(datos, firma)) || SVG.test(datos.subarray(0, MIRAR_SVG).toString('utf8'));

export const imagenDe = (cuerpo) => {
  if (!esObjeto(cuerpo)) throw conEstado(400, FALTA);
  const name = nombreDe(cuerpo);
  const data = contenidoDe(cuerpo.data);
  const type = tipoDe(cuerpo.type);
  if (!esImagen(data)) throw conEstado(400, NO_SE_VE);
  return { name, type, data };
};
