const reglas = { fichero: '../ayudantes.js', pruebas: ['./reglas.test.js'] };

export const MUTANTES = [
  { ...reglas, busca: "name: nombre = ''", cambia: 'name: nombre' },
  { ...reglas, busca: "typeof nombre !== 'string' || ", cambia: '' },
  { ...reglas, busca: 'nombre.length > MAX_NOMBRE', cambia: 'nombre.length >= MAX_NOMBRE' },
  { ...reglas, busca: '  if (!contenido) return SIN_CONTENIDO;\n', cambia: '' },
  { ...reglas, busca: 'contenido.length % 4 === 0 && ', cambia: '' },
  { ...reglas, busca: ' && BASE64.test(contenido)', cambia: '' },
  { ...reglas, busca: 'path.basename(nombre, extension)', cambia: 'path.basename(nombre)' },
  { ...reglas, busca: '/[^a-zA-Z0-9-]/g', cambia: '/[^a-zA-Z0-9-]/' },
  { ...reglas, busca: '/[^a-zA-Z0-9-]/g', cambia: '/[^a-zA-Y0-9-]/g' },
  { ...reglas, busca: '/[^a-z0-9]/g', cambia: '/[^b-z0-9]/g' },
  { ...reglas, busca: '/[^a-z0-9]/g', cambia: '/[^a-z1-9]/g' },
  { ...reglas, busca: '.slice(0, MAX_BASE)', cambia: '' },
  { ...reglas, busca: " || 'adjunto'", cambia: '' },
  { ...reglas, busca: 'extension.toLowerCase()', cambia: 'extension' },
  { ...reglas, busca: " || 'bin'", cambia: '' },
  { ...reglas, busca: '${turno}-', cambia: '' },
];
