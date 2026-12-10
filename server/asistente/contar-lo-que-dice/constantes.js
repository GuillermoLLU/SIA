export const PREGUNTAR = 'ask_user';
export const INTENCION = 'report_intent';
export const DE_LA_PERSONA = 'user';
export const TE_PREGUNTA = 'Te pregunta';
export const NO_SE_PUDO = 'No se pudo.';
export const DESCARTADA = '[Request interrupted by user]';
export const ALGO = /\S/;
export const MAX_DETALLE = 600;
export const MAX_RESULTADO = 1500;
export const COLA_DE_COMANDO = /\n?<shellId: \d+ completed with exit code \d+>\s*$/;
export const PRINCIPIO_DE_RESPUESTA = /^User (?:selected|responded|answered|input)[^:]*:\s*/i;
export const HERRAMIENTAS = new Map([
  ['bash', { nombre: 'Bash', antes: 'Ejecutó ', campos: ['command'], tope: 80, despues: '' }],
  ['view', { nombre: 'Read', antes: 'Leyó ', campos: ['path'], tope: 80, despues: '' }],
  ['create', { nombre: 'Write', antes: 'Escribió ', campos: ['path'], tope: 80, despues: '' }],
  ['edit', { nombre: 'Edit', antes: 'Editó ', campos: ['path'], tope: 80, despues: '' }],
  ['grep', { nombre: 'Grep', antes: 'Buscó «', campos: ['pattern'], tope: 50, despues: '»' }],
  ['glob', { nombre: 'Glob', antes: 'Buscó ficheros ', campos: ['pattern'], tope: 50, despues: '' }],
  ['web_fetch', { nombre: 'WebFetch', antes: 'Consultó ', campos: ['url'], tope: 80, despues: '' }],
  ['web_search', { nombre: 'WebSearch', antes: 'Buscó en internet «', campos: ['query'], tope: 60, despues: '»' }],
  ['task', { nombre: 'Task', antes: 'Encargó una tarea: ', campos: ['description', 'name'], tope: 60, despues: '' }],
  ['skill', { nombre: 'skill', antes: 'Usó la skill ', campos: ['skill'], tope: 40, despues: '' }],
  ['read_bash', { nombre: 'read_bash', antes: 'Leyó la salida de un comando', campos: [], tope: 0, despues: '' }],
  ['stop_bash', { nombre: 'stop_bash', antes: 'Paró un comando', campos: [], tope: 0, despues: '' }],
  ['list_bash', { nombre: 'list_bash', antes: 'Miró los comandos en marcha', campos: [], tope: 0, despues: '' }],
  ['read_agent', { nombre: 'read_agent', antes: 'Leyó lo que lleva un subagente', campos: [], tope: 0, despues: '' }],
  ['write_agent', { nombre: 'write_agent', antes: 'Habló con un subagente', campos: [], tope: 0, despues: '' }],
  ['list_agents', { nombre: 'list_agents', antes: 'Miró sus subagentes', campos: [], tope: 0, despues: '' }],
  ['mcp__knowledge__search_knowledge', { nombre: 'mcp__knowledge__search_knowledge', antes: 'Consultó el conocimiento: «', campos: ['query'], tope: 60, despues: '»' }],
  ['mcp__knowledge__ingest_knowledge', { nombre: 'mcp__knowledge__ingest_knowledge', antes: 'Guardó conocimiento', campos: [], tope: 0, despues: '' }],
]);
