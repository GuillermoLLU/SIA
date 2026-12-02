export const MUTANTES = [
  { fichero: '../base-exigida.js', busca: 'base || ', cambia: '', pruebas: ['./base-exigida.test.js'] },
  { fichero: '../base-exigida.js', busca: ' || SIN_EXIGIRLA.includes(parte)', cambia: '', pruebas: ['./base-exigida.test.js'] },
  { fichero: '../base-exigida.js', busca: '? null : SIN_BASE', cambia: '? SIN_BASE : null', pruebas: ['./base-exigida.test.js'] },
];
