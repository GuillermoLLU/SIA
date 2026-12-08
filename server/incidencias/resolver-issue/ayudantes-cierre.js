import { conEstado } from '../../shared/con-estado.js';
import { MAX_TEXTO } from '../compartido/constantes.js';
import { CARTA, DE_RESOLUCION, FICHA_DE_IMAGEN, MENSAJE_NO_VALIDO, PREGUNTAS, RESUELTA, SIN_MAS, TITULOS } from './constantes-cierre.js';

export const valoresDeResuelta = (nota) => ({ Status: RESUELTA, Status_Reason: SIN_MAS, Resolution: nota.trim() });

// «Hola,», el cuerpo, «Gracias y un saludo,» y la firma, en el idioma del mensaje
const carta = (idioma, cuerpo) => {
  const { hola, gracias, firma } = CARTA[idioma];
  return [hola, cuerpo, gracias, firma].join('\n\n');
};

// El mensaje de resolución al centro: el que se ha visto (y quizá retocado) en el informe o, si no llega, uno con lo
// escrito en cada pregunta, en forma de carta y en el idioma elegido; o el error, si lo que llega no es un texto que quepa
export const mensajeDeResolucion = (campos, mensaje) => {
  if (mensaje !== undefined && (typeof mensaje !== 'string' || mensaje.length > MAX_TEXTO)) throw conEstado(400, MENSAJE_NO_VALIDO);
  if (mensaje?.trim()) return mensaje.trim();
  const cuerpo = PREGUNTAS.map((campo, k) => `${TITULOS[campos.lang][k]}\n${campos[campo].replaceAll(FICHA_DE_IMAGEN, '').trim()}`).join('\n\n');
  return carta(campos.lang, cuerpo);
};

// Las notas que deja al resolver: la interna [RESOLUCION] con la nota de cierre y el mensaje al centro, pública
export const notasDelCierre = (nota, mensaje) => [
  { p_body: nota.trim(), p_visibility: 'internal', p_tag: DE_RESOLUCION },
  { p_body: mensaje, p_visibility: 'public', p_tag: null },
];

// La nota de trabajo de Remedy de una de SIA: «[ETIQUETA] texto», interna o pública
export const notaDeRemedy = ({ p_body: texto, p_visibility: visibilidad, p_tag: etiqueta }) => ({
  'Detailed Description': etiqueta ? `[${etiqueta}] ${texto}` : texto,
  'View Access': visibilidad === 'public' ? 'Public' : 'Internal',
});
