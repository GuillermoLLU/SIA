const motivo = { fichero: '../motivo.js', pruebas: ['./motivo.test.js'] };
const lanzar = { fichero: '../lanzar-copilot.js', pruebas: ['./lanzar-copilot.test.js'] };
const grupo = { fichero: '../ayudantes-lanzar.js', pruebas: ['./ayudantes-lanzar.test.js'] };
const entrada = { fichero: '../ayudantes-entrada.js', pruebas: ['./ayudantes-entrada.test.js'] };

export const MUTANTES = [
  { ...lanzar, busca: 'isWin ? proceso : ', cambia: '' },
  { ...lanzar, busca: 'isWin ? proceso : ', cambia: '!isWin ? proceso : ' },
  { ...lanzar, busca: 'detached: !isWin', cambia: 'detached: true' },
  { ...lanzar, busca: 'detached: !isWin', cambia: 'detached: false' },
  { ...lanzar, busca: 'windowsHide: true', cambia: 'windowsHide: false' },
  { ...lanzar, busca: 'env: env()', cambia: 'env: {}' },
  { ...grupo, busca: 'if (pid) ', cambia: '' },
  { ...grupo, busca: 'process.kill(-pid)', cambia: 'process.kill(pid)' },
  { ...grupo, busca: "if (error.code !== 'ESRCH') throw error;", cambia: '' },
  { ...grupo, busca: "if (error.code !== 'ESRCH') throw error;", cambia: 'throw error;' },
  { ...motivo, busca: "message.includes('ENOENT') ? NO_INSTALADO : ", cambia: '' },
  { ...motivo, busca: '.slice(0, MAX_MOTIVO)', cambia: '' },
  { ...entrada, busca: 'https:\\/\\/', cambia: 'https?:\\/\\/' },
  { ...entrada, busca: '\\b[A-Z0-9]{4}-[A-Z0-9]{4}\\b', cambia: '[A-Z0-9]{4}-[A-Z0-9]{4}' },
  { ...entrada, busca: 'findLast', cambia: 'find' },
  { ...entrada, busca: 'invalid/i', cambia: 'invalid/' },
  { ...entrada, busca: 'linea.trim()', cambia: 'linea' },
  { ...entrada, busca: '.slice(0, MAX_MOTIVO)', cambia: '' },
];
