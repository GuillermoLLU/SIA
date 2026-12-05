import { ETIQUETAS_DEL_METODO } from '../compartido/constantes.js';

export const nombreDeEtiqueta = (codigo) => ETIQUETAS_DEL_METODO.find((etiqueta) => etiqueta.code === codigo).label;

export const notaNueva = ({ texto, visibilidad, etiqueta }) => ({ body: texto.trim(), visibility: visibilidad, tag: etiqueta || null });
