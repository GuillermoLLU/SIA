const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';
const C = '../constantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'ESTADO[estado] || estado', cambia: 'ESTADO[estado]', pruebas: R },
  { fichero: F, busca: 'ESTADO[estado] || estado', cambia: 'estado', pruebas: R },
  { fichero: F, busca: '(motivo ? A_QUIEN', cambia: '(true ? A_QUIEN', pruebas: R },
  { fichero: F, busca: '?.[1] || motivo.toLowerCase()', cambia: '?.[1] || motivo', pruebas: R },
  { fichero: F, busca: '?.[1] || motivo.toLowerCase()', cambia: '?.[0] || motivo.toLowerCase()', pruebas: R },
  { fichero: F, busca: 'motivo.toLowerCase() : \'\'', cambia: 'motivo.toLowerCase() : undefined', pruebas: R },
  { fichero: F, busca: 'if (esPendiente(status) && esperaA(reason))', cambia: 'if (esperaA(reason))', pruebas: R },
  { fichero: F, busca: 'if (esPendiente(status) && esperaA(reason))', cambia: 'if (esPendiente(status))', pruebas: R },
  { fichero: F, busca: 'who === null || who === undefined', cambia: 'who === null', pruebas: R },
  { fichero: F, busca: 'who === null || who === undefined', cambia: 'who === undefined', pruebas: R },
  { fichero: F, busca: 'who || \'cola\'', cambia: 'who', pruebas: R },
  { fichero: F, busca: 'ultimo && esPendiente(paso.status)', cambia: 'esPendiente(paso.status)', pruebas: R },
  { fichero: F, busca: ' && !paso.reason', cambia: '', pruebas: R },
  { fichero: F, busca: ' && esPendiente(issue.status)', cambia: '', pruebas: R },
  { fichero: F, busca: 'reason: issue.reason', cambia: 'reason: \'\'', pruebas: R },
  { fichero: F, busca: 'n === todos.length - 1', cambia: 'n === 0', pruebas: R },
  { fichero: F, busca: 'issue.history?.length', cambia: 'issue.history', pruebas: R },
  { fichero: F, busca: 'issue.history?.length', cambia: 'issue.history.length', pruebas: R },
  { fichero: F, busca: '${estadoDe(from)} → ', cambia: '', pruebas: R },
  { fichero: F, busca: 'de && de !== a', cambia: 'de', pruebas: R },
  { fichero: F, busca: 'de && de !== a', cambia: 'de !== a', pruebas: R },
  { fichero: F, busca: 'nombreDelEstado(a) ?? \'\'', cambia: 'nombreDelEstado(a)', pruebas: R },
  { fichero: C, busca: '|infrastructure/i', cambia: '/i', pruebas: R },
  { fichero: C, busca: '|ssgg|purchase|', cambia: '|ssgg|', pruebas: R },
  { fichero: C, busca: '|local.site|request.information/i', cambia: '|local site|request information/i', pruebas: R },
  { fichero: C, busca: '/client|customer|', cambia: '/client|', pruebas: R },
];
