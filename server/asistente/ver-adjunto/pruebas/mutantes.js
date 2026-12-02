const reglas = { fichero: '../ayudantes.js', pruebas: ['./reglas.test.js'] };

export const MUTANTES = [
  { ...reglas, busca: 'path.extname(nombre)', cambia: 'nombre' },
  { ...reglas, busca: ' ?? BINARIO', cambia: '' },
];
