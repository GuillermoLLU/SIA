const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./ayudantes.test.js'] };
const tarjeta = { fichero: '../ayudantes-tarjeta.js', pruebas: ['./avisar-del-fallo.test.js'] };
const fallos = { fichero: '../fallos.js', pruebas: ['./avisar-del-fallo.test.js'] };
const avisar = { fichero: '../avisar-del-fallo.js', pruebas: ['./avisar-del-fallo.test.js'] };

export const MUTANTES = [
  { ...ayudantes, busca: ".replace(IR_AL_LOGIN, '')", cambia: '' },
  { ...ayudantes, busca: '.trim()', cambia: '' },
  { ...ayudantes, busca: '.slice(0, MAX_DETALLE)', cambia: '' },
  { ...ayudantes, busca: '.slice(-ULTIMAS)', cambia: '' },
  { ...ayudantes, busca: "pieza.kind === 'text' && ", cambia: '' },
  { ...ayudantes, busca: '.slice(0, PRINCIPIO)', cambia: '' },
  { ...tarjeta, busca: 'chat.tarjeta !== tarjeta || ', cambia: '' },
  { ...tarjeta, busca: " || tarjeta.estado !== 'needed'", cambia: '' },
  { ...tarjeta, busca: "tarjeta.estado = 'logged';", cambia: '' },
  { ...tarjeta, busca: 'retry: chat.dicho', cambia: 'retry: null' },
  { ...fallos, busca: 'if (loggedIn) ', cambia: '' },
  { ...fallos, busca: 'texto && ', cambia: '' },
  { ...fallos, busca: '!yaDicho(chat.piezas, texto)', cambia: 'true' },
  { ...fallos, busca: 'ok && ', cambia: '' },
  { ...fallos, busca: '!loggedIn && ', cambia: '' },
  { ...fallos, busca: ' && !chat.tarjeta', cambia: '' },
  { ...avisar, busca: 'hablaDeSesion(texto) ? avisarDeLaSesion : avisarDelMotivo', cambia: 'avisarDelMotivo' },
  { ...avisar, busca: 'hablaDeSesion(texto) ? avisarDeLaSesion : avisarDelMotivo', cambia: 'avisarDeLaSesion' },
];
