import { MAX_MOTIVO } from './constantes.js';

export const codigoDe = (dicho) => ({
  url: dicho.match(/https:\/\/[^\s"')]+/)?.[0] ?? null,
  code: dicho.match(/\b[A-Z0-9]{4}-[A-Z0-9]{4}\b/)?.[0] ?? null,
});

export const motivoDeSalida = (dicho, codigo) => {
  const linea = dicho.split('\n').findLast((una) => /error|fail|denied|expired|invalid/i.test(una));
  return linea ? linea.trim().slice(0, MAX_MOTIVO) : `El login terminó con código ${codigo}.`;
};
