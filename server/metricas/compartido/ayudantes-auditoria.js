import { entries } from '../../shared/remedy-entries.js';

export const cambiosDeAuditoria = (texto) => entries(texto).map(({ at, who, text: cambio }) => {
  const flecha = cambio.indexOf(' → ');
  const dosPuntos = cambio.indexOf(': ');
  if (dosPuntos < 0 || dosPuntos > flecha) return { at, who, field: '', before: '', after: cambio };
  return { at, who, field: cambio.slice(0, dosPuntos), before: cambio.slice(dosPuntos + 2, flecha), after: cambio.slice(flecha + 3) };
});
