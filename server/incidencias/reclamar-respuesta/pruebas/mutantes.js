const V = ['./reclamar-respuesta.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: 'conTexto(texto) && ', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: ' && texto.length <= MAX_TEXTO', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: '!valeElTexto(note) || ', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: ' || !valeElTexto(message)', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'cuerpo ?? {}', cambia: 'cuerpo', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!issue) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: "if (issue.status !== 'PENDING') throw", cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'texto: note.trim()', cambia: 'texto: note', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'nota.warning ? [nota.warning] : []', cambia: '[]', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'clave && piezas.jiraComenta() && piezas.jira.listo()', cambia: 'piezas.jiraComenta() && piezas.jira.listo()', pruebas: V },
  { fichero: '../ayudantes.js', busca: '&& piezas.jiraComenta() &&', cambia: '&&', pruebas: V },
  { fichero: '../ayudantes.js', busca: '&& piezas.jira.listo()', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'reclamacionEnJira(id, message.trim())', cambia: 'reclamacionEnJira(id, message)', pruebas: V },
  { fichero: '../ayudantes.js', busca: "jira = 'commented';", cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: '...(clave ? { key: clave } : {})', cambia: '...({})', pruebas: V },
  { fichero: '../ayudantes.js', busca: "...(avisos.length ? { warning: avisos.join(' ') } : {})", cambia: '...({})', pruebas: V },
];
