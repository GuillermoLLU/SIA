export const MUTANTES = [
  { fichero: '../corte.js', busca: "plataforma === 'win32'", cambia: 'true', pruebas: ['./corte.test.js'] },
  { fichero: '../corte.js', busca: "plataforma === 'win32'", cambia: 'false', pruebas: ['./corte.test.js'] },
  { fichero: '../corte.js', busca: '...entorno, TMPDIR: temporal, TEMP: temporal, TMP: temporal', cambia: 'TMPDIR: temporal, TEMP: temporal, TMP: temporal, ...entorno', pruebas: ['./corte.test.js'] },
  { fichero: '../corte.js', busca: '...entorno, ', cambia: '', pruebas: ['./corte.test.js'] },
];
