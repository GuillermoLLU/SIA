// Los mensajes públicos al centro que redacta SIA (dominio, sin E/S), en forma de carta:
//
//   Hola,
//
//   <el cuerpo>
//
//   Gracias y un saludo,
//
//   Equipo de soporte
//
// En español si la nota de apertura (lo que escribió el centro) está en español; si no, en inglés.

// Palabras muy frecuentes de cada idioma (con espacios alrededor, sobre el texto en minúsculas y sin signos)
const ES = ['el', 'la', 'los', 'las', 'de', 'del', 'que', 'en', 'y', 'no', 'se', 'por', 'con', 'para', 'una', 'un', 'es', 'al', 'lo', 'pero', 'hay', 'está', 'esta', 'nos', 'buenos', 'buenas', 'hola', 'gracias', 'tenemos', 'cuando'];
const EN = ['the', 'and', 'is', 'are', 'to', 'of', 'in', 'it', 'not', 'we', 'with', 'for', 'this', 'that', 'on', 'have', 'has', 'please', 'hello', 'hi', 'thanks', 'when', 'from', 'be', 'can', 'there', 'our', 'an', 'error', 'issue'];
const ES_SET = new Set(ES);
const EN_SET = new Set(EN);

// 'es' | 'en': español si lo parece (más palabras suyas que inglesas, o sus letras propias); si no, inglés
export const langOf = (text) => {
  const t = String(text || '').toLowerCase();
  const words = t.normalize('NFC').split(/[^a-záéíóúüñ]+/).filter(Boolean);
  let es = 0, en = 0;
  for (const w of words) { if (ES_SET.has(w)) es++; if (EN_SET.has(w)) en++; }
  if (/[ñ¿¡]/.test(t)) es += 2;
  return es > 0 && es >= en ? 'es' : 'en';
};

const FRAME = {
  es: { hello: 'Hola,', bye: 'Gracias y un saludo,', team: 'Equipo de soporte' },
  en: { hello: 'Hello,', bye: 'Thank you and best regards,', team: 'Support team' },
};

// La carta con su cuerpo, en lang
export const letter = (lang, body) => {
  const f = FRAME[lang] || FRAME.es;
  return `${f.hello}\n\n${body}\n\n${f.bye}\n\n${f.team}`;
};
