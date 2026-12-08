// Al resolver, en Remedy: Resuelta, con el motivo «acción adicional innecesaria» y la nota de cierre como su resolución
// (Remedy la exige para resolver)
export const RESUELTA = 'Resolved';
export const SIN_MAS = 'No Further Action Required';
export const MENSAJE_NO_VALIDO = 'El mensaje al centro no es válido.';
// la nota interna de resolución, que solo deja Resolver
export const DE_RESOLUCION = 'RESOLUCION';
// el mensaje al centro, sin las fichas de imagen (van en el adjunto), con lo escrito en cada pregunta bajo su título
export const FICHA_DE_IMAGEN = /\[imagen\d+\]/g;
export const PREGUNTAS = ['what', 'how', 'prevent'];
export const TITULOS = {
  es: ['Qué ha ocurrido', 'Cómo se ha resuelto', 'Qué se hará para que no se repita'],
  en: ['What happened', 'How it was solved', 'What we will do to prevent it'],
};
// los avisos al centro, en forma de carta
export const CARTA = {
  es: { hola: 'Hola,', gracias: 'Gracias y un saludo,', firma: 'Equipo de soporte' },
  en: { hola: 'Hello,', gracias: 'Thank you and best regards,', firma: 'Support team' },
};
