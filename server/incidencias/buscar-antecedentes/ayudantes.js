import { candidatasDe, filtrosDelMetodo, opcionesDeBusqueda, tarjetaDe } from '../compartido/ayudantes-relaciones.js';
import { HECHAS } from '../compartido/constantes.js';
import { PERIODOS } from '../compartido/constantes-relaciones.js';

// La búsqueda en las resueltas y cerradas del periodo, como la de la recurrencia → { filters, method, days, periods,
// options, candidates }; las candidatas, de la que se resolvió más tarde a la primera
export const busquedaDeAntecedentes = (issue, resueltas, filtros, dias, nombres) => ({
  filters: filtros,
  method: filtrosDelMetodo(issue),
  days: dias,
  periods: PERIODOS,
  options: opcionesDeBusqueda(issue, resueltas, nombres, HECHAS),
  candidates: candidatasDe(issue, resueltas, filtros, HECHAS).sort((a, b) => b.resolved.localeCompare(a.resolved)).map(tarjetaDe(issue, nombres)),
});
