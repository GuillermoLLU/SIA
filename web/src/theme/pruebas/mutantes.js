export const MUTANTES = [
  { fichero: '../print-vars-helpers.js', busca: 'current.dark ? toggledTheme(current.id) : current', cambia: 'current', pruebas: ['./print-vars-helpers.test.js'] },
  { fichero: '../print-vars-helpers.js', busca: ".join('; ')", cambia: ".join(';')", pruebas: ['./print-vars-helpers.test.js'] },
  { fichero: '../print-vars-helpers.js', busca: '`${k}: ${v}`', cambia: '`${k}:${v}`', pruebas: ['./print-vars-helpers.test.js'] },
];
