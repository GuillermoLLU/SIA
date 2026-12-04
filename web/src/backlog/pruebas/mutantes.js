const R = ['./asignar.test.js'];
const A = '../ayudantes-asignar.js';

export const MUTANTES = [
  { fichero: A, busca: 'people.filter((p) => knowsOrigin(p.groups, issue))', cambia: 'people', pruebas: R },
  { fichero: A, busca: 'knowsOrigin(p.groups, issue)', cambia: '!knowsOrigin(p.groups, issue)', pruebas: R },
  { fichero: A, busca: '${originOf(issue)}', cambia: 'SGA', pruebas: R },
  { fichero: A, busca: "${busy ? 'disabled' : ''}", cambia: "${busy ? '' : 'disabled'}", pruebas: R },
  { fichero: A, busca: "${busy ? 'Asignando…' : 'Asignar'}", cambia: "${busy ? 'Asignar' : 'Asignando…'}", pruebas: R },
];
