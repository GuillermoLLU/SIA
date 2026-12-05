const renombrar = { fichero: '../renombrar-servidor.js', pruebas: ['./renombrar-servidor.test.js'] };

export const MUTANTES = [
  { ...renombrar, busca: 'replaceAll', cambia: 'replace' },
  { ...renombrar, busca: 'texto.replaceAll(NOMBRE_ANTIGUO, NOMBRE)', cambia: 'texto' },
  { ...renombrar, busca: 'replaceAll(NOMBRE_ANTIGUO, NOMBRE)', cambia: 'replaceAll(NOMBRE, NOMBRE_ANTIGUO)' },
];
