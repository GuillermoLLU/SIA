export const MUTANTES = [
  { fichero: '../huella.js', busca: '\'sha256\'', cambia: '\'sha1\'', pruebas: ['./huella.test.js'] },
  { fichero: '../huella.js', busca: 'digest(\'hex\')', cambia: 'digest(\'base64\')', pruebas: ['./huella.test.js'] },
  { fichero: '../id-de-skill.js', busca: 'decodeURIComponent(parte)', cambia: 'parte', pruebas: ['./id-de-skill.test.js'] },
  { fichero: '../id-de-skill.js', busca: 'ID_DE_SKILL.test(id) ? id : null', cambia: 'id', pruebas: ['./id-de-skill.test.js'] },
  { fichero: '../id-de-skill.js', busca: 'ID_DE_SKILL.test(id) ? id : null', cambia: 'null', pruebas: ['./id-de-skill.test.js'] },
  { fichero: '../resultado.js', busca: 'if (error) throw conEstado(500, error.message);', cambia: '', pruebas: ['./resultado.test.js'] },
  { fichero: '../resultado.js', busca: 'return data;', cambia: 'return [];', pruebas: ['./resultado.test.js'] },
];
