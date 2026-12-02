const tramas = { fichero: '../tramas.js', pruebas: ['./tramas.test.js'] };
const lectura = { fichero: '../ayudantes-tramas.js', pruebas: ['./tramas.test.js'] };
const conexion = { fichero: '../conexion.js', pruebas: ['./conexion.test.js'] };
const modelos = { fichero: '../modelos.js', pruebas: ['./modelos.test.js'] };
const sesion = { fichero: '../sesion.js', pruebas: ['./sesion.test.js'] };
const repartir = { fichero: '../repartir.js', pruebas: ['./repartir.test.js'] };

export const MUTANTES = [
  { ...tramas, busca: '${cuerpo.length}', cambia: '${JSON.stringify(mensaje).length}' },
  { ...tramas, busca: 'leido = resto;', cambia: '' },
  { ...tramas, busca: 'Buffer.alloc(0)', cambia: 'Buffer.alloc(1)' },
  { ...lectura, busca: '.filter(Boolean)', cambia: '' },
  { ...lectura, busca: 'tramasDe(primera.resto)', cambia: 'tramasDe(leido)' },
  { ...lectura, busca: 'if (fin < 0) return null;', cambia: 'if (fin <= 0) return null;' },
  { ...lectura, busca: 'leido.length < hasta', cambia: 'leido.length <= hasta' },
  { ...lectura, busca: '  if (!cabecera) return { mensaje: null, resto: leido.subarray(desde) };\n', cambia: '' },
  { ...conexion, busca: 'ultima += 1;', cambia: 'ultima = 1;' },
  { ...conexion, busca: 'error.message || SIN_MOTIVO', cambia: 'error.message' },
  { ...conexion, busca: 'if (fin) peticion.reject(fin);\n      else ', cambia: '' },
  { ...conexion, busca: 'code = NEGADO', cambia: 'code = 0' },
  { ...conexion, busca: 'Object(params)', cambia: 'params' },
  { ...conexion, busca: 'method ? alLlegar', cambia: 'true ? alLlegar' },
  { ...conexion, busca: '    cierre.resolve();\n', cambia: '' },
  { ...modelos, busca: 'if (id === AUTO) return ELIGE_POR_TI;\n', cambia: '' },
  { ...modelos, busca: 'billing?.multiplier ?? 1', cambia: 'billing?.multiplier || 1' },
  { ...modelos, busca: "multiplicador === 1 ? '' : ", cambia: '' },
  { ...modelos, busca: 'provider.label || provider.id', cambia: 'provider.label' },
  { ...modelos, busca: 'provider?.id ? ', cambia: 'provider ? ' },
  { ...modelos, busca: 'modelo.name || modelo.id', cambia: 'modelo.name' },
  { ...modelos, busca: 'Array.isArray(esfuerzos) ? esfuerzos.map(String) : []', cambia: '(esfuerzos ?? []).map(String)' },
  { ...modelos, busca: 'modelo.defaultReasoningEffort ? String(modelo.defaultReasoningEffort) : null', cambia: 'String(modelo.defaultReasoningEffort)' },
  { ...modelos, busca: 'modelo?.id && ', cambia: '' },
  { ...modelos, busca: " && modelo.policy?.state !== 'disabled'", cambia: '' },
  { ...modelos, busca: 'modelos.find(({ id }) => id === AUTO) ?? ', cambia: '' },
  { ...modelos, busca: '?? modelos[0] ', cambia: '' },
  { ...modelos, busca: ' ?? null', cambia: '' },
  { ...sesion, busca: 'mcp && ', cambia: '' },
  { ...sesion, busca: 'modelo.provider && ', cambia: '' },
  { ...sesion, busca: "tools: ['*']", cambia: 'tools: []' },
  { ...repartir, busca: 'id !== undefined', cambia: 'id' },
  { ...repartir, busca: 'params.sessionId !== undefined && ', cambia: '' },
  { ...repartir, busca: 'esDeOtra && pide', cambia: 'esDeOtra' },
  { ...repartir, busca: '  if (esDeOtra) return;\n', cambia: '' },
  { ...repartir, busca: 'atienden.map((atiende) => atiende(chat, mensaje)).includes(true)', cambia: 'atienden.some((atiende) => atiende(chat, mensaje))' },
  { ...repartir, busca: 'pide && !atendido', cambia: 'pide' },
  { ...repartir, busca: 'pide && !atendido', cambia: '!atendido' },
];
