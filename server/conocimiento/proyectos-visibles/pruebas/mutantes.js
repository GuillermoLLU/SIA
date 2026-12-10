export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '.filter(Boolean)', cambia: '', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: 'new Map(proyectos.map(({ id, name }) => [id, name]))', cambia: 'proyectos.map(({ id, name }) => [id, name])', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes.js', busca: '({ id, name }));', cambia: '({ id: name, name: id }));', pruebas: ['./reglas.test.js'] },
];
