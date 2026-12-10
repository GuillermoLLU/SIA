const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./ayudantes.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: "PATH = ''", cambia: "PATH = '/zz'" },
  { ...ayudantes, busca: 'PATHEXT = EXTENSIONES_DE_WINDOWS', cambia: "PATHEXT = ''" },
  { ...ayudantes, busca: 'isWin ? path.win32 : path.posix', cambia: 'path.posix' },
  { ...ayudantes, busca: 'isWin ? path.win32 : path.posix', cambia: 'path.win32' },
  { ...ayudantes, busca: "PATHEXT.split(';').filter(Boolean)", cambia: "PATHEXT.split(';')" },
  { ...ayudantes, busca: "filter(Boolean), ''] :", cambia: 'filter(Boolean)] :' },
  { ...ayudantes, busca: "PATH.split(delimiter).filter(Boolean)", cambia: 'PATH.split(delimiter)' },
  { ...ayudantes, busca: ": [''];", cambia: ': [];' },
];
