const tramas = { fichero: '../tramas.js', pruebas: ['./tramas.test.js'] };
const lectura = { fichero: '../ayudantes-tramas.js', pruebas: ['./tramas.test.js'] };
const motivo = { fichero: '../motivo.js', pruebas: ['./motivo.test.js'] };
const lanzar = { fichero: '../lanzar-copilot.js', pruebas: ['./lanzar-copilot.test.js'] };
const entrada = { fichero: '../ayudantes-entrada.js', pruebas: ['./ayudantes-entrada.test.js'] };
const anotar = { fichero: '../anotar.js', pruebas: ['./chat.test.js'] };
const contar = { fichero: '../contar.js', pruebas: ['./chat.test.js'] };
const quitar = { fichero: '../quitar-pregunta.js', pruebas: ['./chat.test.js'] };
const evento = { fichero: '../evento.js', pruebas: ['./chat.test.js'] };
const linea = { fichero: '../en-una-linea.js', pruebas: ['./en-una-linea.test.js'] };
const lista = { fichero: '../ayudantes-abiertos.js', pruebas: ['./socket.test.js'] };
const abiertos = { fichero: '../abiertos.js', pruebas: ['./socket.test.js'] };
const socket = { fichero: '../mandar.js', pruebas: ['./socket.test.js'] };
const enganchar = { fichero: '../enganchar.js', pruebas: ['./socket.test.js'] };

export const MUTANTES = [
  { ...tramas, busca: '${cuerpo.length}', cambia: '${JSON.stringify(mensaje).length}' },
  { ...tramas, busca: 'leido = resto;', cambia: '' },
  { ...tramas, busca: 'Buffer.alloc(0)', cambia: 'Buffer.alloc(1)' },
  { ...lectura, busca: '.filter(Boolean)', cambia: '' },
  { ...lectura, busca: 'tramasDe(primera.resto)', cambia: 'tramasDe(leido)' },
  { ...lectura, busca: 'if (fin < 0) return null;', cambia: 'if (fin <= 0) return null;' },
  { ...lectura, busca: 'leido.length < hasta', cambia: 'leido.length <= hasta' },
  { ...lectura, busca: '  if (!cabecera) return { mensaje: null, resto: leido.subarray(desde) };', cambia: '' },
  { ...lanzar, busca: 'isWin ? proceso : ', cambia: '' },
  { ...lanzar, busca: 'isWin ? proceso : ', cambia: '!isWin ? proceso : ' },
  { ...lanzar, busca: 'detached: !isWin', cambia: 'detached: true' },
  { ...lanzar, busca: 'detached: !isWin', cambia: 'detached: false' },
  { ...lanzar, busca: 'windowsHide: true', cambia: 'windowsHide: false' },
  { ...lanzar, busca: 'env: env()', cambia: 'env: {}' },
  { ...motivo, busca: "message.includes('ENOENT') ? NO_INSTALADO : ", cambia: '' },
  { ...motivo, busca: 'enUnaLinea(message)', cambia: 'message' },
  { ...linea, busca: '.slice(0, MAX_MOTIVO)', cambia: '' },
  { ...linea, busca: ".replaceAll(DE_CONTROL, ' ')", cambia: '' },
  { ...entrada, busca: 'https:\\/\\/', cambia: 'https?:\\/\\/' },
  { ...entrada, busca: '\\b[A-Z0-9]{4}-[A-Z0-9]{4}\\b', cambia: '[A-Z0-9]{4}-[A-Z0-9]{4}' },
  { ...entrada, busca: 'findLast', cambia: 'find' },
  { ...entrada, busca: 'invalid/i', cambia: 'invalid/' },
  { ...entrada, busca: 'linea.trim()', cambia: 'linea' },
  { ...entrada, busca: '.slice(0, MAX_MOTIVO)', cambia: '' },
  { ...anotar, busca: '  if (!piezas.length) return;', cambia: '' },
  { ...anotar, busca: 'chat.piezas.splice(0, chat.piezas.length - MAX_PIEZAS);', cambia: '' },
  { ...anotar, busca: 'chat.piezas.length - MAX_PIEZAS', cambia: 'chat.piezas.length + 1 - MAX_PIEZAS' },
  { ...anotar, busca: 'items: piezas', cambia: 'items: chat.piezas' },
  { ...contar, busca: '  soltarTexto(chat);', cambia: '' },
  { ...quitar, busca: 'chat.preguntas.delete(requestId);', cambia: 'chat.preguntas.clear();' },
  { ...evento, busca: 'method === EVENTO && params.event', cambia: 'params.event' },
  { ...evento, busca: 'method === EVENTO && params.event', cambia: 'method === EVENTO' },
  { ...evento, busca: 'Object(params.event.data)', cambia: 'params.event.data' },
  { ...lista, busca: 'Boolean(ws)', cambia: 'ws' },
  { ...lista, busca: '...meta, ', cambia: '' },
  { ...abiertos, busca: 'sessions: lista()', cambia: 'sessions: chats' },
  { ...socket, busca: 'ws && ', cambia: '' },
  { ...socket, busca: ' && ws.readyState === ws.OPEN', cambia: '' },
  { ...enganchar, busca: 'abierto.ws && ', cambia: '' },
  { ...enganchar, busca: ' && abierto.ws !== conexion.ws', cambia: '' },
  { ...enganchar, busca: '  conexion.abierto = abierto;', cambia: '' },
  { ...enganchar, busca: '  abiertos.contarLista();', cambia: '' },
];
