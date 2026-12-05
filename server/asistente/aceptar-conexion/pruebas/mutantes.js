const aceptar = { fichero: '../aceptar-conexion.js', pruebas: ['./aceptar-conexion.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./aceptar-conexion.test.js'] };

export const MUTANTES = [
  { ...aceptar, busca: '  if (!deEsteEquipo(req)) return false;\n', cambia: '' },
  { ...aceptar, busca: '.catch(() => null)', cambia: '' },
  { ...aceptar, busca: 'Boolean(contexto)', cambia: 'true' },
  { ...ayudantes, busca: 'URL.canParse(url, AQUI) ? ', cambia: 'true ? ' },
  { ...ayudantes, busca: "get('a')", cambia: "get('b')" },
  { ...aceptar, busca: 'deEsteEquipo(req)', cambia: 'deEsteEquipo(null)' },
];
