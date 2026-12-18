export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '===', cambia: '!==', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: '] ?? null', cambia: '] && null', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'analysis ?? null', cambia: 'analysis && null', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'background ?? null', cambia: 'background && null', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: '? null })', cambia: '? undefined })', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'null,', cambia: 'undefined,', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: '? null };', cambia: '? undefined };', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'issue.worklog', cambia: 'null', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'notas,', cambia: 'null,', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ultimas.analysis', cambia: 'null', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: 'ultimas.background', cambia: 'null', pruebas: ['./comprobar.test.js'] },
  { fichero: '../ayudantes.js', busca: ' ({ key, ', cambia: ' ({ key: null, ', pruebas: ['./comprobar.test.js'] },
];
