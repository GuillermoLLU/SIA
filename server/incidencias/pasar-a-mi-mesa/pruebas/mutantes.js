const P = ['./pasar.test.js'];
const F = '../ayudantes-pasar.js';

export const MUTANTES = [
  { fichero: F, busca: 'platform.rpc(accessToken', cambia: 'platform.rpc(null', pruebas: P },
  { fichero: F, busca: '...origenParaLaBase(foto, id)', cambia: '', pruebas: P },
  { fichero: F, busca: 'issue && aSuNombre', cambia: 'issue || aSuNombre', pruebas: P },
  { fichero: F, busca: 'aSuNombre(issue, user.name)', cambia: 'aSuNombre(issue, null)', pruebas: P },
  { fichero: F, busca: '  if (!valores) return;', cambia: '', pruebas: P },
  { fichero: F, busca: 'enRemedy.cambiar(id, valores)', cambia: 'enRemedy.cambiar(id, {})', pruebas: P },
  { fichero: F, busca: 'error.status || 503', cambia: 'error.status && 503', pruebas: P },
  { fichero: F, busca: 'error.status || 503', cambia: '503', pruebas: P },
];
