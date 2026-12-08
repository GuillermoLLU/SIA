import { ETIQUETAS_DEL_METODO } from '../compartido/constantes.js';
import { AVISO, EMPEZADA, TAMBIEN_EN_REMEDY } from './constantes.js';

export const nombreDeEtiqueta = (codigo) => ETIQUETAS_DEL_METODO.find((etiqueta) => etiqueta.code === codigo).label;

export const notaNueva = ({ texto, visibilidad, etiqueta }) => ({ body: texto.trim(), visibility: visibilidad, tag: etiqueta || null });

// las de la barra de una issue: incidente mayor y servicio restablecido, solo en una crítica (el bridge también lo mira)
export const etiquetasDeLaBarra = (critica) => ETIQUETAS_DEL_METODO.filter((etiqueta) => critica || !etiqueta.critica);

// lo que dice al anotar: el aviso del bridge si Remedy no la aceptó; si no, si pasó a En curso o llegó a Remedy
export const avisoDe = ({ warning, started, remedy }) => warning || (started ? EMPEZADA : remedy ? TAMBIEN_EN_REMEDY : AVISO);
