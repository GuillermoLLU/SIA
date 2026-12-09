const P = ['./busqueda.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'filters: filtros', cambia: 'filters: null', pruebas: P },
  { fichero: F, busca: 'method: filtrosDelMetodo(issue)', cambia: 'method: null', pruebas: P },
  { fichero: F, busca: 'days: dias', cambia: 'days: 90', pruebas: P },
  { fichero: F, busca: 'periods: PERIODOS', cambia: 'periods: []', pruebas: P },
  { fichero: F, busca: 'opcionesDeBusqueda(issue, resueltas, nombres, HECHAS)', cambia: 'opcionesDeBusqueda(issue, [], nombres, HECHAS)', pruebas: P },
  { fichero: F, busca: 'candidatasDe(issue, resueltas, filtros, HECHAS)', cambia: 'candidatasDe(issue, resueltas, filtros, new Set([\'RESOLVED\']))', pruebas: P },
  { fichero: F, busca: 'b.resolved.localeCompare(a.resolved)', cambia: 'a.resolved.localeCompare(b.resolved)', pruebas: P },
  { fichero: F, busca: 'tarjetaDe(issue, nombres)', cambia: 'tarjetaDe(issue, new Map())', pruebas: P },
];
