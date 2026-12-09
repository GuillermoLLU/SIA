// el marco de los mensajes públicos al centro, en cada idioma
export const CARTA = {
  es: { hola: 'Hola,', gracias: 'Gracias y un saludo,', firma: 'Equipo de soporte' },
  en: { hola: 'Hello,', gracias: 'Thank you and best regards,', firma: 'Support team' },
};
// palabras muy frecuentes de cada idioma, para saber en cuál escribió el centro
export const PALABRAS_ES = new Set(['el', 'la', 'los', 'las', 'de', 'del', 'que', 'en', 'y', 'no', 'se', 'por', 'con', 'para', 'una', 'un', 'es', 'al', 'lo', 'pero', 'hay', 'está', 'esta', 'nos', 'buenos', 'buenas', 'hola', 'gracias', 'tenemos', 'cuando']);
export const PALABRAS_EN = new Set(['the', 'and', 'is', 'are', 'to', 'of', 'in', 'it', 'not', 'we', 'with', 'for', 'this', 'that', 'on', 'have', 'has', 'please', 'hello', 'hi', 'thanks', 'when', 'from', 'be', 'can', 'there', 'our', 'an', 'error', 'issue']);
