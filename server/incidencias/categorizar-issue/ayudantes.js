import { conEstado } from '../../shared/con-estado.js';
import { maxDelTitulo, nivelesQueFaltan, partirElResumen, resumenCon } from '../compartido/ayudantes-categorizacion.js';
import { CAMPOS_DE_PRODUCTO, CAMPOS_OPERACIONALES, ETIQUETAS_DE_PRODUCTO, ETIQUETAS_OPERACIONALES } from '../compartido/constantes-categorizacion.js';
import { esObjeto } from '../compartido/es-objeto.js';
import { NO_VALIDA } from './constantes.js';

const textos = (lista, cuantos) => {
  if (!Array.isArray(lista) || lista.length !== cuantos) throw conEstado(400, NO_VALIDA);
  return lista.map((valor) => String(valor ?? '').trim());
};

// Lo que llega de la web → { title, product: [4], operational: [1] }, recortado, o el error
export const categorizacionLimpia = (cuerpo) => {
  if (!esObjeto(cuerpo)) throw conEstado(400, NO_VALIDA);
  return { title: String(cuerpo.title ?? '').trim(), product: textos(cuerpo.product, CAMPOS_DE_PRODUCTO.length), operational: textos(cuerpo.operational, CAMPOS_OPERACIONALES.length) };
};

const deCadaCampo = (campos, valores) => Object.fromEntries(campos.map((campo, k) => [campo, valores[k] || null]));

// Todo se comprueba contra el catálogo del ticket y el largo del resumen → los valores de Remedy (el resumen con el
// título tras su base, y cada nivel, null el vacío), o el error con lo que falta o lo que no cabe
export const valoresDeRemedy = ({ title, product, operational }, catalogo, resumen) => {
  const faltan = [...nivelesQueFaltan(catalogo.product, product, ETIQUETAS_DE_PRODUCTO), ...nivelesQueFaltan(catalogo.operational, operational, ETIQUETAS_OPERACIONALES)];
  if (faltan.length) throw conEstado(400, `Falta por cubrir: ${faltan.join(', ')}.`);
  const { base } = partirElResumen(resumen);
  if (title.length > maxDelTitulo(base)) throw conEstado(400, `El título no cabe: como mucho ${maxDelTitulo(base)} caracteres.`);
  return { Description: resumenCon(base, title), ...deCadaCampo(CAMPOS_DE_PRODUCTO, product), ...deCadaCampo(CAMPOS_OPERACIONALES, operational) };
};
