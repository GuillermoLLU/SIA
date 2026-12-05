const seguir = { fichero: '../seguir-con-sesion.js', pruebas: ['./seguir-con-sesion.test.js'] };

export const MUTANTES = [
  { ...seguir, busca: '!tarjeta || ', cambia: '' },
  { ...seguir, busca: " || tarjeta.estado === 'ready'", cambia: '' },
  { ...seguir, busca: "  tarjeta.estado = 'ready';\n", cambia: '' },
];
