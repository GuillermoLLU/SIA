const V = ['./diagnosticar.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '!conTexto(texto) || ', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: ' || texto.length > MAX_TEXTO', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'cuerpo?.text', cambia: 'cuerpo.text', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!ABIERTAS.has(issue.status)) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'clave ? conPrefijo(clave, texto) : texto.trim()', cambia: 'texto.trim()', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'clave ? conPrefijo(clave, texto) : texto.trim()', cambia: 'clave ? conPrefijo(clave, texto) : texto', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'nota.warning ? [nota.warning] : []', cambia: '[]', pruebas: V },
  { fichero: '../ayudantes.js', busca: "if (issue.status === 'PENDING') {", cambia: 'if (true) {', pruebas: V },
  { fichero: '../ayudantes.js', busca: '...(issue.assignee ? {} : { Assignee: quien.user.name })', cambia: '...({})', pruebas: V },
  { fichero: '../ayudantes.js', busca: "...(avisos.length ? { warning: avisos.join(' ') } : {})", cambia: '...({})', pruebas: V },
];
