const enviar = { fichero: '../enviar-lo-pendiente.js', pruebas: ['./enviar-lo-pendiente.test.js'] };

export const MUTANTES = [
  { ...enviar, busca: 'if (pendiente) ', cambia: '' },
  { ...enviar, busca: '{ pendiente: null, plazo: null }', cambia: '{ plazo: null }' },
];
