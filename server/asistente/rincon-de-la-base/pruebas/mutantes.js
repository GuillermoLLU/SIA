const rincon = { fichero: '../rincon-de-la-base.js', pruebas: ['./rincon-de-la-base.test.js'] };

export const MUTANTES = [
  { ...rincon, busca: 'base ? path.join(bases, base.id) : workspace', cambia: 'path.join(bases, `${base?.id}`)' },
  { ...rincon, busca: 'base ? path.join(bases, base.id) : workspace', cambia: 'workspace' },
  { ...rincon, busca: 'path.join(bases, base.id)', cambia: 'bases' },
];
