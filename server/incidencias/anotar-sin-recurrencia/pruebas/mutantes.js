const P = ['./anotar.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'issue.parent || hijasDe(issue).length', cambia: 'hijasDe(issue).length', pruebas: P },
  { fichero: F, busca: '|| hijasDe(issue).length', cambia: '', pruebas: P },
  { fichero: F, busca: 'RECURRENCIA, notaSinRecurrencia', cambia: 'null, notaSinRecurrencia', pruebas: P },
  { fichero: F, busca: 'nombresDeCentros(piezas.foto.leer().issues)', cambia: 'new Map()', pruebas: P },
  { fichero: F, busca: 'quien.accessToken', cambia: 'null', pruebas: P },
  { fichero: F, busca: 'loQueSigue(piezas.lectura, issue)', cambia: '\'search\'', pruebas: P },
  { fichero: F, busca: '\'anotar la recurrencia de\'', cambia: '\'\'', pruebas: P },
];
