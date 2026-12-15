import { conEstado } from '../../shared/con-estado.js';
import { BORRADOR_NO_VALIDO, MAX_TEXTO, TEXTO_LARGO } from '../compartido/constantes.js';
import { MOTIVOS_SIN_ANALIZAR } from '../compartido/constantes-categorias.js';
import { esObjeto } from '../compartido/es-objeto.js';
import { CAMPOS, IDIOMAS, MOTIVO_FUERA, PASOS, SIN_IDIOMA } from './constantes-campos.js';

export const textoDe = (valor) => {
  if (typeof valor !== 'string') throw conEstado(400, BORRADOR_NO_VALIDO);
  if (valor.length > MAX_TEXTO) throw conEstado(400, TEXTO_LARGO);
  return valor;
};

export const motivoDe = (valor = '') => {
  if (valor !== '' && !MOTIVOS_SIN_ANALIZAR.some((motivo) => motivo.id === valor)) throw conEstado(400, MOTIVO_FUERA);
  return valor;
};

export const camposDeResolver = (cuerpo) => {
  if (!esObjeto(cuerpo)) throw conEstado(400, BORRADOR_NO_VALIDO);
  const textos = Object.fromEntries(CAMPOS.map((campo) => [campo, textoDe(cuerpo[campo] ?? '')]));
  const category = textoDe(cuerpo.category ?? '');
  const unanalyzed = motivoDe(cuerpo.unanalyzed);
  const suggested = textoDe(cuerpo.suggested ?? '');
  const why = textoDe(cuerpo.why ?? '');
  const lang = cuerpo.lang ?? 'es';
  if (!IDIOMAS.includes(lang)) throw conEstado(400, SIN_IDIOMA);
  const step = Number(cuerpo.step ?? 1);
  if (!PASOS.includes(step)) throw conEstado(400, BORRADOR_NO_VALIDO);
  return { ...textos, category, unanalyzed, suggested, why, lang, step };
};
