const R = ['./reglas.test.js'];
const F = '../ayudantes-reglas.js';

export const MUTANTES = [
  { fichero: F, busca: "issue.status === 'PENDING' ? ['chase'", cambia: "issue.status !== 'PENDING' ? ['chase'", pruebas: R },
  { fichero: F, busca: "...(mia ? [] : ['reassign'])", cambia: "...(mia ? ['reassign'] : [])", pruebas: R },
  { fichero: F, busca: "issue.status !== 'PENDING' && issue.priority === 'CRITICAL'", cambia: "issue.priority === 'CRITICAL'", pruebas: R },
  { fichero: F, busca: "issue.priority === 'CRITICAL'", cambia: "issue.priority !== 'CRITICAL'", pruebas: R },
  { fichero: F, busca: "...(mia && issue.status !== 'PENDING' ? ['split'] : [])", cambia: "...(mia ? ['split'] : [])", pruebas: R },
  { fichero: F, busca: "...(mia ? ['transfer'] : [])", cambia: "...(['transfer'])", pruebas: R },
  { fichero: F, busca: "...(mia && issue.status !== 'PENDING' ? ['release'] : [])", cambia: "...(mia ? ['release'] : [])", pruebas: R },
  { fichero: F, busca: 'grupo.includes(clave)', cambia: '!grupo.includes(clave)', pruebas: R },
  { fichero: F, busca: '.filter((grupo) => grupo.length)', cambia: '', pruebas: R },
  { fichero: F, busca: 'TERCERO[issue.reason]', cambia: 'undefined', pruebas: R },
  { fichero: F, busca: "motivo && motivo !== 'Escalada'", cambia: 'motivo', pruebas: R },
  { fichero: F, busca: "motivo !== 'Escalada' ?", cambia: "motivo === 'Escalada' ?", pruebas: R },
  { fichero: F, busca: '.reverse()', cambia: '', pruebas: R },
  { fichero: F, busca: '/^pending$/i', cambia: '/^pending$/', pruebas: R },
  { fichero: F, busca: '/^pending$/i', cambia: '/pending/i', pruebas: R },
  { fichero: F, busca: 'ultimo ? ultimo[0] : issue.modified', cambia: 'issue.modified', pruebas: R },
];
