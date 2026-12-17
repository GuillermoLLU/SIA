const reglas = { fichero: '../reglas.js', pruebas: ['./reglas.test.js'] };
const escucha = { fichero: '../escucha.js', pruebas: ['./escucha.test.js'] };
const conexion = { fichero: '../conexion.js', pruebas: ['./conexion.test.js'] };

export const MUTANTES = [
  { ...reglas, busca: '${INSTRUCCION}\\n<<<', cambia: '${INSTRUCCION} <<<' },
  { ...reglas, busca: '${texto}\\n>>>', cambia: '${texto}>>>' },
  { ...reglas, busca: 'workingDirectory: carpeta', cambia: "workingDirectory: '.'" },
  { ...reglas, busca: 'streaming: false', cambia: 'streaming: true' },
  { ...reglas, busca: 'requestPermission: true', cambia: 'requestPermission: false' },
  { ...reglas, busca: 'requestUserInput: false', cambia: 'requestUserInput: true' },
  { ...reglas, busca: 'dicho.trim()', cambia: 'dicho' },
  { ...reglas, busca: 'if (!traduccion) throw', cambia: 'if (false) throw' },
  { ...escucha, busca: "evento?.type === 'assistant.message'", cambia: "evento?.type !== 'assistant.message'" },
  { ...escucha, busca: "String(evento.data.content ?? '')", cambia: 'String(evento.data.content)' },
  { ...escucha, busca: "evento?.type === 'session.idle'", cambia: "evento?.type !== 'session.idle'" },
  { ...escucha, busca: "evento?.type === 'session.error'", cambia: "evento?.type !== 'session.error'" },
  { ...escucha, busca: 'evento.data.message || SIN_MOTIVO', cambia: 'evento.data.message' },
  { ...conexion, busca: 'ultima += 1;', cambia: 'ultima = 1;' },
  { ...conexion, busca: 'fin ??= new Error(CERRADO);', cambia: 'fin = null;' },
  { ...conexion, busca: 'error.message || SIN_MOTIVO', cambia: 'error.message' },
  { ...conexion, busca: 'if (!mensaje.method) return contestado(mensaje);', cambia: '' },
  { ...conexion, busca: 'mensaje.id === undefined', cambia: 'mensaje.id !== undefined' },
  { ...conexion, busca: 'params: Object(mensaje.params)', cambia: 'params: mensaje.params' },
  { ...conexion, busca: 'error: NO_SE_ATIENDE', cambia: 'result: NO_SE_ATIENDE' },
  { ...conexion, busca: "proceso.stdin.on('error', () => {});", cambia: '' },
  { ...conexion, busca: "proceso.on('error', acabar);", cambia: '' },
  { ...conexion, busca: "proceso.on('exit', acabar);", cambia: '' },
  { ...conexion, busca: 'cierre.resolve();', cambia: '' },
  { ...conexion, busca: 'if (fin) peticion.reject(fin);', cambia: 'if (false) peticion.reject(fin);' },
  { ...conexion, busca: "(method, params = {})", cambia: '(method, params)' },
];
