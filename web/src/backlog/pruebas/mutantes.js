const R = ['./worklog.test.js'];
const A = '../ayudantes-worklog.js';
const W = '../worklog.js';

export const MUTANTES = [
  { fichero: A, busca: 'String(text)', cambia: 'text', pruebas: R },
  { fichero: A, busca: '.trim()', cambia: '', pruebas: R },
  { fichero: A, busca: ".trim()", cambia: '.trimEnd()', pruebas: R },
  { fichero: A, busca: ".trim()", cambia: '.trimStart()', pruebas: R },
  { fichero: A, busca: "split('\\n')[0]", cambia: "split('\\n')[1]", pruebas: R },
  { fichero: A, busca: "split('\\n')[0]", cambia: "split(' ')[0]", pruebas: R },
  { fichero: A, busca: 'l.length > 90', cambia: 'l.length >= 90', pruebas: R },
  { fichero: A, busca: 'l.length > 90', cambia: 'l.length > 91', pruebas: R },
  { fichero: A, busca: 'l.slice(0, 90)', cambia: 'l.slice(0, 89)', pruebas: R },
  { fichero: A, busca: 'l.slice(0, 90)', cambia: 'l.slice(0, 91)', pruebas: R },
  { fichero: A, busca: '…`', cambia: '`', pruebas: R },
  { fichero: A, busca: ': l;', cambia: ": '';", pruebas: R },
  { fichero: W, busca: 'if (!worklog)', cambia: 'if (worklog === undefined)', pruebas: R },
  { fichero: W, busca: 'if (!worklog.length)', cambia: 'if (worklog.length > 1)', pruebas: R },
  { fichero: W, busca: 'newestFirst(worklog)', cambia: 'worklog', pruebas: R },
  { fichero: W, busca: "k === 0 ? ' open' : ''", cambia: "k === 1 ? ' open' : ''", pruebas: R },
  { fichero: W, busca: "k === 0 ? ' open' : ''", cambia: "' open'", pruebas: R },
  { fichero: W, busca: '<b>${esc(n.who)}</b>', cambia: '<b>${n.who}</b>', pruebas: R },
  { fichero: W, busca: '${esc(firstLine(n.text))}', cambia: '${firstLine(n.text)}', pruebas: R },
  { fichero: W, busca: '${esc(firstLine(n.text))}', cambia: '${esc(n.text)}', pruebas: R },
  { fichero: W, busca: 'whenLabel(n.at, now)', cambia: 'whenLabel(n.at)', pruebas: R },
  { fichero: W, busca: '<p>${esc(n.text)}</p>', cambia: '<p>${n.text}</p>', pruebas: R },
];
