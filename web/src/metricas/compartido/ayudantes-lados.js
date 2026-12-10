import { DIAS_DE_ACTIVIDAD, EMPRESAS } from './constantes-lados.js';

export const porCabeza = (m) => [0, 1].map((k) => (m.perHead() ? m.heads(k).size || 1 : 1));

export const nombreDelLado = (m, k) => (m.perHead() && !m.S.sides[k].people ? `Media de ${EMPRESAS[m.S.sides[k].company]}` : m.NAMES()[k]);

export const nombresDeLosLados = (m) => (m.perHead() ? [0, 1].map((k) => nombreDelLado(m, k)) : null);

export const volumenPorLado = (m, listas, por = 1) => listas.slice(0, 2).map((l, k) => {
  if (!m.perHead()) return { n: l.length, v: l.length / por };
  const personas = m.heads(k).size;
  return { n: personas, v: personas ? l.length / personas / por : null };
});

export const notaPorPersona = (m) => (m.perHead() ? ` · por persona: lo de cada lado entre sus personas; el equipo, quien ha tenido actividad en los ${DIAS_DE_ACTIVIDAD} días antes del final del periodo (${[0, 1].map((k) => `${nombreDelLado(m, k)}: ${m.heads(k).size}`).join(' · ')})` : '');
