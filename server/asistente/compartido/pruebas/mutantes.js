const motivo = { fichero: '../motivo.js', pruebas: ['./motivo.test.js'] };
const lanzar = { fichero: '../lanzar-copilot.js', pruebas: ['./lanzar-copilot.test.js'] };
const entrada = { fichero: '../ayudantes-entrada.js', pruebas: ['./ayudantes-entrada.test.js'] };
const chat = (fichero) => ({ fichero, pruebas: ['./chat.test.js'] });
const linea = { fichero: '../en-una-linea.js', pruebas: ['./en-una-linea.test.js'] };

export const MUTANTES = [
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
  { ...chat('../anotar.js'), busca: '  if (!piezas.length) return;\n', cambia: '' },
  { ...chat('../anotar.js'), busca: 'chat.piezas.splice(0, chat.piezas.length - MAX_PIEZAS);', cambia: '' },
  { ...chat('../anotar.js'), busca: 'chat.piezas.length - MAX_PIEZAS', cambia: 'chat.piezas.length + 1 - MAX_PIEZAS' },
  { ...chat('../anotar.js'), busca: 'items: piezas', cambia: 'items: chat.piezas' },
  { ...chat('../contar.js'), busca: '  soltarTexto(chat);\n', cambia: '' },
  { ...chat('../quitar-pregunta.js'), busca: 'chat.preguntas.delete(requestId);', cambia: 'chat.preguntas.clear();' },
  { ...chat('../evento.js'), busca: 'method === EVENTO && params.event', cambia: 'params.event' },
  { ...chat('../evento.js'), busca: 'method === EVENTO && params.event', cambia: 'method === EVENTO' },
  { ...chat('../evento.js'), busca: 'Object(params.event.data)', cambia: 'params.event.data' },
];
