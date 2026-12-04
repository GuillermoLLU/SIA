const R = ['./reglas.test.js'];
const V = ['./vista.test.js'];
const A = '../ayudantes-reglas.js';
const W = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: A, busca: 'persona.id === id', cambia: 'persona.id !== id', pruebas: R },
  { fichero: A, busca: "?.name || ESA_PERSONA", cambia: '?.name', pruebas: R },
  { fichero: A, busca: '`Asignada a ${nombre}: ya está en su mesa.`', cambia: "'Asignada'", pruebas: R },
  { fichero: W, busca: 'equipo.filter((p) => conoceElOrigen(p.groups, issue))', cambia: 'equipo', pruebas: V },
  { fichero: W, busca: 'conoceElOrigen(p.groups, issue)', cambia: '!conoceElOrigen(p.groups, issue)', pruebas: V },
  { fichero: W, busca: '${origenDe(issue)}', cambia: 'SGA', pruebas: V },
  { fichero: W, busca: "${ocupada ? 'disabled' : ''}", cambia: "${ocupada ? '' : 'disabled'}", pruebas: V },
  { fichero: W, busca: "${ocupada ? 'Asignando…' : 'Asignar'}", cambia: "${ocupada ? 'Asignar' : 'Asignando…'}", pruebas: V },
  { fichero: W, busca: '(error ? `<p', cambia: '(!error ? `<p', pruebas: V },
  { fichero: W, busca: '${esc(error)}', cambia: '${error}', pruebas: V },
];
