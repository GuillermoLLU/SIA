export const MUTANTES = [
  { fichero: '../takes-orders.js', busca: 'Boolean(s?.view) && ', cambia: '', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: 's?.view', cambia: 's.view', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: ' && !s.dead', cambia: '', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: '!s.dead', cambia: 's.dead', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../takes-orders.js', busca: ' && isOpen(s.ws)', cambia: '', pruebas: ['./takes-orders.test.js'] },
  { fichero: '../protocol.js', busca: 'if (!isOpen(ws)) return false;', cambia: '', pruebas: ['./send-on.test.js'] },
  { fichero: '../protocol.js', busca: 'if (!isOpen(ws)) return false;', cambia: 'if (isOpen(ws)) return false;', pruebas: ['./send-on.test.js'] },
  { fichero: '../protocol.js', busca: 'return false;', cambia: 'return true;', pruebas: ['./send-on.test.js'] },
  { fichero: '../protocol.js', busca: 'ws.send(JSON.stringify(m));', cambia: '', pruebas: ['./send-on.test.js'] },
  { fichero: '../protocol.js', busca: 'JSON.stringify(m)', cambia: 'm', pruebas: ['./send-on.test.js'] },
  { fichero: '../protocol.js', busca: 'return true;', cambia: 'return false;', pruebas: ['./send-on.test.js'] },
];
