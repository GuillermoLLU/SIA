export const MUTANTES = [
  { fichero: '../abrir-base.js', busca: '[base.url, base.key, headers]', cambia: '[base.key, headers]', pruebas: ['./abrir-base.test.js'] },
  { fichero: '../abrir-base.js', busca: '[base.url, base.key, headers]', cambia: '[base.url, headers]', pruebas: ['./abrir-base.test.js'] },
  { fichero: '../abrir-base.js', busca: '[base.url, base.key, headers]', cambia: '[base.url, base.key]', pruebas: ['./abrir-base.test.js'] },
  { fichero: '../abrir-base.js', busca: '!clientes.has(conexion)', cambia: 'true', pruebas: ['./abrir-base.test.js'] },
  { fichero: '../abrir-base.js', busca: 'siaHeaders(base.tokens, base.powerKey)', cambia: 'siaHeaders(base.tokens, \'\')', pruebas: ['./abrir-base.test.js'] },
  { fichero: '../abrir-base.js', busca: 'siaHeaders(base.tokens, base.powerKey)', cambia: 'siaHeaders([], base.powerKey)', pruebas: ['./abrir-base.test.js'] },
  { fichero: '../abrir-base.js', busca: '{ fetch, headers }', cambia: '{ headers }', pruebas: ['./abrir-base.test.js'] },
];
