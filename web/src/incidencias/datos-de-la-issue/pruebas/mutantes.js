const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'ESTADO[i.status] || i.status', cambia: 'ESTADO[i.status]', pruebas: R },
  { fichero: F, busca: "i.status || '—'", cambia: "'—'", pruebas: R },
  { fichero: F, busca: '.at(-1)?.[0]', cambia: '.at(0)?.[0]', pruebas: R },
  { fichero: F, busca: '|| i.reported', cambia: "|| ''", pruebas: R },
  { fichero: F, busca: "i.status === 'PENDING'", cambia: "i.status !== 'PENDING'", pruebas: R },
  { fichero: F, busca: "MOTIVO[i.reason] || ''", cambia: "MOTIVO[i.reason]", pruebas: R },
];
