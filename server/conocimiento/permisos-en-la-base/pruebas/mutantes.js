export const MUTANTES = [
  { fichero: '../permisos-en-la-base.js', busca: 'base?.powerKey ? ', cambia: 'true ? ', pruebas: ['./permisos-en-la-base.test.js'] },
  { fichero: '../permisos-en-la-base.js', busca: 'base?.powerKey', cambia: 'base.powerKey', pruebas: ['./permisos-en-la-base.test.js'] },
  { fichero: '../permisos-en-la-base.js', busca: '?.me', cambia: '.me', pruebas: ['./permisos-en-la-base.test.js'] },
  { fichero: '../permisos-en-la-base.js', busca: ': null', cambia: ': {}', pruebas: ['./permisos-en-la-base.test.js'] },
];
