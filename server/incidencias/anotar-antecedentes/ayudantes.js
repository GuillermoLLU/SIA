import { NO_ES_ANTECEDENTE, SIN_ANTECEDENTES } from './constantes.js';

export const problemaDeLosAntecedentes = (marcadas, antecedentes) => {
  const posibles = new Set(antecedentes.map((antecedente) => antecedente.id));
  const valen = Array.isArray(marcadas) && new Set(marcadas).size === marcadas.length && marcadas.every((marcada) => posibles.has(marcada));
  return valen ? null : NO_ES_ANTECEDENTE;
};

export const notaDeAntecedentes = (marcadas) => (marcadas.length ? `Antecedentes en Remedy: ${marcadas.map((antecedente) => `${antecedente.id} (${antecedente.text})`).join('; ')}.` : SIN_ANTECEDENTES);

export const miembrosDe = (id, familia) => (familia ? [familia.parent.id, ...familia.children.map((hija) => hija.id)] : [id]);
