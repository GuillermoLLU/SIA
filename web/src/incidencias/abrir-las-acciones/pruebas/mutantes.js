const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: 'mesa.escalations.items.find((e) => e.id === id)', cambia: 'undefined', pruebas: R },
  { fichero: F, busca: '(e) => e.id === id', cambia: '(e) => e.id !== id', pruebas: R },
  { fichero: F, busca: 'issue.claimedBy?.name || ', cambia: '', pruebas: R },
  { fichero: F, busca: ' || issue.assignee', cambia: '', pruebas: R },
  { fichero: F, busca: "issue.assignee || ''", cambia: 'issue.assignee', pruebas: R },
  { fichero: F, busca: '(i) => i.id === id', cambia: '(i) => i.id !== id', pruebas: R },
];
