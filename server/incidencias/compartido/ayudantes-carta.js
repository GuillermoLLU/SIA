// Los mensajes públicos al centro que redacta SIA, en forma de carta: «Hola,», el cuerpo, «Gracias y un saludo,» y la
// firma del equipo. Los usan Resolver (el mensaje de resolución) y los escalados (el aviso al escalar o al unirla).
import { CARTA, PALABRAS_EN, PALABRAS_ES } from './constantes-carta.js';

// 'es' | 'en': el idioma de un texto del centro (su nota de apertura): español si lo parece (más palabras suyas que
// inglesas, o sus letras propias); si no, inglés
export const idiomaDe = (texto) => {
  const t = String(texto ?? '').toLowerCase();
  const palabras = t.split(/[^a-záéíóúüñ]+/).filter(Boolean);
  const es = palabras.filter((p) => PALABRAS_ES.has(p)).length + (/[ñ¿¡]/.test(t) ? 2 : 0);
  const en = palabras.filter((p) => PALABRAS_EN.has(p)).length;
  return es > 0 && es >= en ? 'es' : 'en';
};

// La carta con su cuerpo, en ese idioma
export const carta = (idioma, cuerpo) => {
  const { hola, gracias, firma } = CARTA[idioma];
  return [hola, cuerpo, gracias, firma].join('\n\n');
};
