const V = ['./reabrir.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '!conTexto(motivo) || ', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: ' || motivo.length > MAX_TEXTO', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'cuerpo?.reason', cambia: 'cuerpo.reason', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!clave) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: "if (issue.status !== 'PENDING') throw", cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!piezas.jira.listo()) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!ticket) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!esFinal(ticket)) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (piezas.jiraComenta()) {', cambia: 'if (false) {', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!transicion) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'await piezas.jira.transicionar(clave, transicion.id);', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'estado = transicion.to.name;', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: "hecho = 'reopened';", cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'comentarioDeReabrir(id, motivo.trim())', cambia: 'comentarioDeReabrir(id, motivo)', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'notaDeReabrir(clave, estado, motivo.trim())', cambia: 'notaDeReabrir(clave, estado, motivo)', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (nota.warning) avisos.push', cambia: 'if (false) avisos.push', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'await piezas.mirarLosJira();', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: '...(estado ? { status: estado } : {})', cambia: '...({})', pruebas: V },
  { fichero: '../ayudantes.js', busca: "...(avisos.length ? { warning: avisos.join(' ') } : {})", cambia: '...({})', pruebas: V },
  { fichero: '../constantes.js', busca: "estado ? ` (pasa a ${estado})` : ''", cambia: "''", pruebas: V },
];
