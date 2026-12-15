const A = ['./ayudantes.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'padre.jira ?', cambia: '!padre.jira ?', pruebas: A },
  { fichero: F, busca: "=== 'background'", cambia: "!== 'background'", pruebas: A },
  { fichero: F, busca: '.at(-1)?.body', cambia: '.at(0)?.body', pruebas: A },
  { fichero: F, busca: '  ?? ultimaDeCada(padre.worklog).background?.text\n', cambia: '', pruebas: A },
  { fichero: F, busca: '.background?.text', cambia: '.analysis?.text', pruebas: A },
  { fichero: F, busca: '  ?? SIN_ANTECEDENTES;', cambia: '  ?? null;', pruebas: A },
  { fichero: F, busca: 'texto.length > MAX_NOTA', cambia: 'texto.length >= MAX_NOTA', pruebas: A },
  { fichero: F, busca: 'texto.length > MAX_NOTA', cambia: 'texto.length < MAX_NOTA', pruebas: A },
  { fichero: F, busca: 'MAX_NOTA - CORTE.length', cambia: 'MAX_NOTA', pruebas: A },
  { fichero: F, busca: '${CORTE}`', cambia: '`', pruebas: A },
  { fichero: F, busca: 'origenDe(foto.buscar(id))', cambia: "'SGA'", pruebas: A },
];
