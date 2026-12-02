const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./ayudantes.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: ".replace(PREFIJO_LARGO, '')", cambia: '' },
  { ...ayudantes, busca: ".replace(BARRAS_FINALES, '')", cambia: '' },
  { ...ayudantes, busca: '.toLowerCase()', cambia: '' },
  { ...ayudantes, busca: "path.resolve(ruta.replace(PREFIJO_LARGO, ''))", cambia: "ruta.replace(PREFIJO_LARGO, '')" },
  { ...ayudantes, busca: 'normal(una) === normal(otra)', cambia: 'normal(otra).startsWith(normal(una))' },
];
