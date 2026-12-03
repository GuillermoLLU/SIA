import { conEstado } from '../../shared/con-estado.js';
import { BORRADOR_NO_VALIDO, MAX_TEXTO, TEXTO_LARGO } from '../compartido/constantes.js';
import { CATEGORIAS_DE_CIERRE } from '../compartido/constantes-categorias.js';
import { esObjeto } from '../compartido/es-objeto.js';
import { CAMPOS, CATEGORIA_FUERA, IDIOMAS, PASOS, SIN_IDIOMA } from './constantes-campos.js';

export const textoDe = (valor) => {
  if (typeof valor !== 'string') throw conEstado(400, BORRADOR_NO_VALIDO);
  if (valor.length > MAX_TEXTO) throw conEstado(400, TEXTO_LARGO);
  return valor;
};

export const categoriaDe = (valor = '') => {
  if (valor !== '' && !CATEGORIAS_DE_CIERRE.some((categoria) => categoria.id === valor)) throw conEstado(400, CATEGORIA_FUERA);
  return valor;
};

export const camposDeResolver = (cuerpo) => {
  if (!esObjeto(cuerpo)) throw conEstado(400, BORRADOR_NO_VALIDO);
  const textos = Object.fromEntries(CAMPOS.map((campo) => [campo, textoDe(cuerpo[campo] ?? '')]));
  const category = categoriaDe(cuerpo.category);
  const lang = cuerpo.lang ?? 'es';
  if (!IDIOMAS.includes(lang)) throw conEstado(400, SIN_IDIOMA);
  const step = Number(cuerpo.step ?? 1);
  if (!PASOS.includes(step)) throw conEstado(400, BORRADOR_NO_VALIDO);
  return { ...textos, category, lang, step };
};
