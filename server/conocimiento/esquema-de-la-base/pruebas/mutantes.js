export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: 'estado?.version', cambia: 'estado.version', pruebas: ['./esquema-de-la-base.test.js'] },
  { fichero: '../ayudantes.js', busca: '>= VERSION', cambia: '> VERSION', pruebas: ['./esquema-de-la-base.test.js'] },
  { fichero: '../ayudantes.js', busca: '>= VERSION', cambia: '=== VERSION', pruebas: ['./esquema-de-la-base.test.js'] },
  { fichero: '../esquema-de-la-base.js', busca: '!alDia', cambia: 'alDia', pruebas: ['./esquema-de-la-base.test.js'] },
];
