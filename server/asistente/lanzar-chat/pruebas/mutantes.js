const reglas = { fichero: '../ayudantes.js', pruebas: ['./reglas.test.js'] };
const salidas = { fichero: '../ayudantes-salidas.js', pruebas: ['./reglas.test.js'] };
const arranque = { fichero: '../ayudantes-arranque.js', pruebas: ['./lanzar-chat.test.js'] };
const fuera = { fichero: '../ayudantes-salidas.js', pruebas: ['./lanzar-chat.test.js'] };
const lanzar = { fichero: '../lanzar-chat.js', pruebas: ['./lanzar-chat.test.js'] };

export const MUTANTES = [
  { ...reglas, busca: "conocimiento === 'demand' ? 'demand' : 'auto'", cambia: "conocimiento ?? 'auto'" },
  { ...reglas, busca: 'Array.isArray(pedidos) && ', cambia: '' },
  { ...reglas, busca: 'pedidos.length ? ', cambia: 'true ? ' },
  { ...reglas, busca: 'pedidos.includes(id)', cambia: 'true' },
  { ...reglas, busca: 'error.sinSesion ? SIN_SESION : ', cambia: '' },
  { ...reglas, busca: 'error.sinSesion', cambia: "'sinSesion' in error" },
  { ...reglas, busca: '${error.message}', cambia: '' },
  { ...reglas, busca: 'starting: true', cambia: 'starting: false' },
  { ...reglas, busca: 'issue && ', cambia: '' },
  { ...salidas, busca: "type: 'meta', ", cambia: '' },
  { ...arranque, busca: 'if (primero) ', cambia: '' },
  { ...arranque, busca: 'if (abierto.ws) ', cambia: '' },
  { ...arranque, busca: 'starting: false', cambia: 'starting: true' },
  { ...arranque, busca: '  abierto.chat = chat;\n', cambia: '' },
  { ...arranque, busca: 'return chat;', cambia: '' },
  { ...arranque, busca: "  if (abierto.corte.signal.aborted) return mandar(abierto.ws, { type: 'gone' });\n", cambia: '' },
  { ...arranque, busca: '  abiertos.chats.delete(abierto.id);\n', cambia: '' },
  { ...fuera, busca: '    Object.assign(abierto.meta, cambio);\n', cambia: '' },
  { ...fuera, busca: '    abiertos.chats.delete(abierto.id);\n', cambia: '' },
  { ...fuera, busca: 'abierto.ws?.close()', cambia: 'abierto.ws.close()' },
  { ...lanzar, busca: '    if (!instalado()) return mandar(conexion.ws, SIN_COPILOT);\n', cambia: '' },
  { ...lanzar, busca: '    if (conexion.ws.readyState !== conexion.ws.OPEN) return null;\n', cambia: '' },
  { ...lanzar, busca: 'ultimo += 1', cambia: 'ultimo = 1' },
  { ...lanzar, busca: 'elegir(visibles.map(({ id }) => id), proyectos)', cambia: 'visibles.map(({ id }) => id)' },
  { ...lanzar, busca: '    abiertos.chats.set(abierto.id, abierto);\n', cambia: '' },
  { ...lanzar, busca: '    enganchar(abiertos, conexion, abierto);\n', cambia: '' },
  { ...arranque, busca: '  abiertos.contarLista();\n  return chat;', cambia: '  return chat;' },
  { ...arranque, busca: 'enviar(chat, ', cambia: 'enviar(null, ' },
  { ...arranque, busca: 'effort: chat.esfuerzo', cambia: 'effort: null' },
  { ...arranque, busca: 'modelVia: chat.via', cambia: 'modelVia: null' },
  { ...lanzar, busca: 'proyectosVisibles(enUso)', cambia: 'proyectosVisibles(null)' },
];
