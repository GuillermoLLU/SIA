import { ETIQUETA, RESUELTA, RESUELTA_EN_SIA } from './constantes.js';

// Para resolver faltan notas del método
export const estaBloqueado = (comprobado) => comprobado.missing.length > 0;

// Lo escrito en una pregunta, para el mensaje al centro: sin las fichas de imagen (van en el adjunto) ni espacios al
// final de cada línea
export const respuestaDe = (texto) => texto.replaceAll(ETIQUETA, '').replaceAll(/[ \t]+$/gm, '').trim();

// El mensaje al centro, como se ve en el informe: sin espacios a los lados de cada línea ni más de una línea en blanco
// seguida
export const mensajeDelInforme = (texto) => texto.replaceAll(/^[ \t]+|[ \t]+$/gm, '').replaceAll(/\n{3,}/g, '\n\n').trim();

// Lo que se dice al acabar: el aviso del bridge, si lo hay, o si se ha resuelto también en Remedy
export const avisoDeResuelta = (hecho) => hecho.warning ?? (hecho.resolved ? RESUELTA : RESUELTA_EN_SIA);
