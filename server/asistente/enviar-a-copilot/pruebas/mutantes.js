const rutas = { fichero: '../rutas-de-imagen.js', pruebas: ['./rutas-de-imagen.test.js'] };
const ayudantes = { fichero: '../ayudantes.js', pruebas: ['./mensaje.test.js'] };
const mensaje = { fichero: '../mensaje.js', pruebas: ['./mensaje.test.js'] };
const enviar = { fichero: '../enviar-a-copilot.js', pruebas: ['./enviar-a-copilot.test.js'] };

export const MUTANTES = [
  { ...rutas, busca: 'index + extension.length', cambia: 'index' },
  { ...rutas, busca: 'length <= MAX_RUTA', cambia: 'length < MAX_RUTA' },
  { ...rutas, busca: '.slice(0, MAX_IMAGENES)', cambia: '' },
  { ...ayudantes, busca: '.toLowerCase()', cambia: '' },
  { ...ayudantes, busca: 'replaceAll', cambia: 'replace' },
  { ...ayudantes, busca: '() => `[imagen adjunta: ${path.win32.basename(ruta)}]`', cambia: '`[imagen adjunta: ${path.win32.basename(ruta)}]`' },
  { ...ayudantes, busca: 'displayName: path.win32.basename(ruta)', cambia: 'displayName: path.posix.basename(ruta)' },
  { ...ayudantes, busca: '[imagen adjunta: ${path.win32.basename(ruta)}]', cambia: '[imagen adjunta: ${path.posix.basename(ruta)}]' },
  { ...mensaje, busca: 'visible || (imagenes.length > 0 && texto)', cambia: 'visible' },
  { ...mensaje, busca: 'visible || (imagenes.length > 0 && texto)', cambia: 'imagenes.length > 0 && texto' },
  { ...mensaje, busca: 'visible || (imagenes.length > 0 && texto)', cambia: 'visible ?? (imagenes.length > 0 && texto)' },
  { ...mensaje, busca: 'visible || (imagenes.length > 0 && texto)', cambia: 'visible || texto' },
  { ...mensaje, busca: "enTurno ? 'immediate' : 'enqueue'", cambia: "enTurno ? 'enqueue' : 'immediate'" },
  { ...mensaje, busca: 'sinRutas(texto, imagenes)', cambia: 'texto' },
  { ...mensaje, busca: '...(imagenes.length > 0 && { attach', cambia: '...(true && { attach' },
  { ...enviar, busca: 'ocupado: true', cambia: 'ocupado: false' },
  { ...enviar, busca: 'dicho: texto, ', cambia: '' },
  { ...enviar, busca: ', tarjeta: null', cambia: '' },
  { ...enviar, busca: '    chat.enTurno = true;\n', cambia: '' },
  { ...enviar, busca: 'error: true', cambia: 'error: false' },
];
