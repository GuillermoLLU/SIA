const cortar = { fichero: '../cortar.js', pruebas: ['./cortar.test.js'] };
const herramientas = { fichero: '../herramientas.js', pruebas: ['./herramientas.test.js'] };
const fichas = { fichero: '../ayudantes-herramientas.js', pruebas: ['./herramientas.test.js'] };
const piezas = { fichero: '../ayudantes.js', pruebas: ['./traducir.test.js'] };
const traducir = { fichero: '../traducir.js', pruebas: ['./traducir.test.js'] };
const contar = { fichero: '../contar-lo-que-dice.js', pruebas: ['./contar-lo-que-dice.test.js'] };

export const MUTANTES = [
  { ...cortar, busca: 'signos.length > tope', cambia: 'signos.length >= tope' },
  { ...cortar, busca: 'Array.from(texto)', cambia: "texto.split('')" },
  { ...cortar, busca: "`${signos.slice(0, tope).join('')}…`", cambia: "signos.slice(0, tope).join('')" },
  { ...herramientas, busca: 'Object(datos.arguments)', cambia: 'datos.arguments' },
  { ...herramientas, busca: 'name: ficha.nombre', cambia: 'name: nombre' },
  { ...fichas, busca: '.filter(Boolean)', cambia: '' },
  { ...fichas, busca: '.slice(0, 1)', cambia: '' },
  { ...fichas, busca: ".split('\\n')[0]", cambia: '' },
  { ...fichas, busca: 'mcpServerName && mcpToolName ? `mcp__', cambia: 'mcpServerName || mcpToolName ? `mcp__' },
  { ...fichas, busca: 'toolTitle || toolName', cambia: 'toolName' },
  { ...fichas, busca: "typeof argumentos.old_str === 'string'", cambia: 'argumentos.old_str' },
  { ...fichas, busca: "nombre === 'edit' && ", cambia: '' },
  { ...fichas, busca: "String(argumentos.command ?? '')", cambia: "String(argumentos.command || '')" },
  { ...piezas, busca: 'agentId || data.parentToolCallId', cambia: 'agentId && data.parentToolCallId' },
  { ...piezas, busca: 'timestamp || null', cambia: 'timestamp' },
  { ...piezas, busca: 'source === DE_LA_PERSONA && text', cambia: 'text' },
  { ...piezas, busca: 'source = DE_LA_PERSONA', cambia: 'source' },
  { ...piezas, busca: "String(content ?? '').trim()", cambia: "String(content ?? '')" },
  { ...piezas, busca: 'ALGO.test(text)', cambia: 'text' },
  { ...piezas, busca: 'messageId || evento.id', cambia: 'evento.id' },
  { ...piezas, busca: 'Object(evento.data.arguments)', cambia: 'evento.data.arguments' },
  { ...piezas, busca: 'Array.isArray(choices) ? choices : []', cambia: 'choices ?? []' },
  { ...piezas, busca: 'opciones.length && texto', cambia: 'opciones.length' },
  { ...piezas, busca: 'opciones.length && texto', cambia: 'texto' },
  { ...piezas, busca: 'memoria.preguntadas.set(toolCallId, texto);', cambia: '' },
  { ...piezas, busca: '  memoria.calladas.add(toolCallId);\n', cambia: '' },
  { ...piezas, busca: '  memoria.calladas.add(data.toolCallId);\n', cambia: '' },
  { ...piezas, busca: 'cortar(detail, MAX_DETALLE)', cambia: 'detail' },
  { ...piezas, busca: 'cortar(loDevuelto(data), MAX_RESULTADO)', cambia: 'loDevuelto(data)' },
  { ...piezas, busca: ".replace(PRINCIPIO_DE_RESPUESTA, '')", cambia: '' },
  { ...piezas, busca: ".replace(COLA_DE_COMANDO, '')", cambia: '' },
  { ...piezas, busca: 'error?.message || NO_SE_PUDO', cambia: 'error?.message' },
  { ...piezas, busca: 'error: success === false', cambia: 'error: !success' },
  { ...piezas, busca: 'if (memoria.calladas.has(id)) return [];', cambia: '' },
  { ...traducir, busca: '!evento || ', cambia: '' },
  { ...traducir, busca: ' || deSubagente(evento)', cambia: '' },
  { ...contar, busca: "if (piezas.some(({ kind }) => kind === 'user')) ", cambia: '' },
  { ...contar, busca: 'piezas.some(', cambia: 'piezas.every(' },
  { ...contar, busca: 'fallido: false', cambia: 'fallido: true' },
];
