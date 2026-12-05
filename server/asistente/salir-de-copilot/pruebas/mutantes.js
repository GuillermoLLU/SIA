const lineas = { fichero: '../lineas.js', pruebas: ['./lineas.test.js'] };
const lectura = { fichero: '../ayudantes-lineas.js', pruebas: ['./lineas.test.js'] };
const peticiones = { fichero: '../peticiones.js', pruebas: ['./peticiones.test.js'] };

export const MUTANTES = [
  { ...lineas, busca: '})}\\n`', cambia: '})}`' },
  { ...lineas, busca: '${resto}${trozo}', cambia: '${trozo}' },
  { ...lineas, busca: 'resto = lineas.pop();', cambia: 'lineas.pop();' },
  { ...lectura, busca: '.filter(Boolean)', cambia: '' },
  { ...peticiones, busca: 'fin ??= error', cambia: 'fin = error' },
  { ...peticiones, busca: '    if (method) return;\n', cambia: '' },
  { ...peticiones, busca: 'error.message || SIN_MOTIVO', cambia: 'error.message' },
  { ...peticiones, busca: '    if (fin) peticion.reject(fin);\n    else ', cambia: '    ' },
  { ...peticiones, busca: 'ultima += 1;', cambia: 'ultima = 1;' },
  { ...peticiones, busca: 'method, params })', cambia: 'method })' },
];
