export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: 'skill.scope && huella(skill.scope)', cambia: 'skill.scope', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: '?? null', cambia: '', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: '[grupo.token, grupo.name]', cambia: '[grupo.name, grupo.token]', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: '...skill, ', cambia: '', pruebas: ['./ayudantes.test.js'] },
  { fichero: '../ayudantes.js', busca: '?? null', cambia: '|| null', pruebas: ['./ayudantes.test.js'] },
];
