const V = ['./ver-jira-de-la-issue.test.js'];

export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: 'await piezas.foto.alDia();', cambia: '', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!issue) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'if (!clave) throw', cambia: 'if (false) throw', pruebas: V },
  { fichero: '../ayudantes.js', busca: '...(jiraError ? { jiraError } : {})', cambia: '...({})', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'diagnosis: diagnosticoDelJira(jira, clave)', cambia: "diagnosis: ''", pruebas: V },
  { fichero: '../ayudantes.js', busca: 'closing: comentarioDeCierre(jira)', cambia: 'closing: null', pruebas: V },
  { fichero: '../ayudantes.js', busca: 'enlaceAlTicket(piezas.jiraBase(), clave)', cambia: "''", pruebas: V },
];
