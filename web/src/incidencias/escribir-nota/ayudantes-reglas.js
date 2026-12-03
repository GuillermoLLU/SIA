import { ETIQUETAS } from './constantes.js';

export const nombreDeEtiqueta = (codigo) => ETIQUETAS.find((etiqueta) => etiqueta.code === codigo).label;

export const notaNueva = ({ texto, visibilidad, etiqueta }) => ({ body: texto.trim(), visibility: visibilidad, tag: etiqueta || null });
