const saludar = { fichero: '../saludar.js', pruebas: ['./saludar.test.js'] };

export const MUTANTES = [
  { ...saludar, busca: '  ponerAlDiaSkills(base());\n', cambia: '' },
  { ...saludar, busca: 'sessions: abiertos.lista()', cambia: 'sessions: []' },
  { ...saludar, busca: 'available: instalado()', cambia: 'available: true' },
];
