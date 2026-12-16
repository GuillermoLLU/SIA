const P = ['./ayudantes.test.js'];
const A = '../ayudantes.js';
const N = '../ayudantes-notas.js';

export const MUTANTES = [
  { fichero: A, busca: 'if (!group) return SIN_GRUPO;', cambia: '', pruebas: P },
  { fichero: A, busca: 'if (!ABIERTAS.has(group.status))', cambia: 'if (ABIERTAS.has(group.status))', pruebas: P },
  { fichero: A, busca: '!Array.isArray(children) ||', cambia: '', pruebas: P },
  { fichero: A, busca: 'children.length === 0) return', cambia: 'children.length === 1) return', pruebas: P },
  { fichero: A, busca: 'children.length > MAX_A_LA_VEZ', cambia: 'children.length >= MAX_A_LA_VEZ', pruebas: P },
  { fichero: A, busca: 'new Set(children).size !== children.length ||', cambia: '', pruebas: P },
  { fichero: A, busca: '!children.every((hija) => anadibles.has(hija))', cambia: 'false', pruebas: P },
  { fichero: A, busca: 'loose.map((suelta) => suelta.id)', cambia: '[]', pruebas: P },
  { fichero: N, busca: "padre.jira ? `está escalada en ${padre.jira}` : 'no está escalada'", cambia: "'no está escalada'", pruebas: P },
  { fichero: N, busca: "=== 'background').at(-1)", cambia: "=== 'background').at(0)", pruebas: P },
  { fichero: N, busca: "=== 'background')", cambia: "!== 'background')", pruebas: P },
  { fichero: N, busca: '  ?? ultimaDeCada(padre.worklog).background?.text\n', cambia: '', pruebas: P },
  { fichero: N, busca: 'texto.length > MAX_NOTA', cambia: 'texto.length >= MAX_NOTA', pruebas: P },
  { fichero: N, busca: 'MAX_NOTA - CORTE.length', cambia: 'MAX_NOTA', pruebas: P },
];
