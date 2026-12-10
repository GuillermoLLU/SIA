const servidor = { fichero: '../servidor-de-conocimiento.js', pruebas: ['./servidor-de-conocimiento.test.js'] };

export const MUTANTES = [
  { ...servidor, busca: 'base && {', cambia: 'base !== undefined && {' },
  { ...servidor, busca: "proyectos.join(',')", cambia: "proyectos.join(';')" },
  { ...servidor, busca: 'headerValue(base.tokens)', cambia: "base.tokens.join(',')" },
  { ...servidor, busca: 'base.url', cambia: 'base.key' },
  { ...servidor, busca: 'base.key', cambia: 'base.url' },
  { ...servidor, busca: 'args: [servidor]', cambia: 'args: []' },
  { ...servidor, busca: 'command: execPath', cambia: 'command: servidor' },
];
