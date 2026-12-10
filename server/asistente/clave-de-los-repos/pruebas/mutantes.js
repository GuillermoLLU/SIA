const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./ayudantes.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: '!IDENTIDADES.includes(variable)', cambia: 'IDENTIDADES.includes(variable)' },
  { ...ayudantes, busca: 'const env = sinIdentidades(entorno);', cambia: 'const env = entorno;' },
  { ...ayudantes, busca: '!clave || !guion', cambia: '!clave' },
  { ...ayudantes, busca: '!clave || !guion', cambia: '!guion' },
  { ...ayudantes, busca: 'BASH_ENV: guion', cambia: 'BASH_ENV: propio' },
  { ...ayudantes, busca: 'propio && propio !== guion', cambia: 'propio' },
  { ...ayudantes, busca: 'propio && propio !== guion', cambia: 'propio !== guion' },
  { ...ayudantes, busca: 'args: ARGUMENTOS', cambia: 'args: []' },
  { ...ayudantes, busca: 'SIA_GH_TOKEN: clave, ', cambia: '' },
];
