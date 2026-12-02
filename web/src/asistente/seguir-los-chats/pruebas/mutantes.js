export const MUTANTES = [
  { fichero: '../ayudantes-reglas.js', busca: 'type === \'sessions', cambia: 'type !== \'sessions', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'type === \'hello', cambia: 'type !== \'hello', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '||', cambia: '&&', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' - ', cambia: ' + ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '? sessions : ', cambia: '? undefined : ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' : null;', cambia: ' : undefined;', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: 'null', cambia: 'undefined', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' ? ', cambia: ' && false ? ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: ' ? ', cambia: ' || true ? ', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '(texto))', cambia: '(null))', pruebas: ['./reglas.test.js'] },
  { fichero: '../ayudantes-reglas.js', busca: '(texto);', cambia: '(null);', pruebas: ['./reglas.test.js'] },
];
