const P = ['./categorizacion.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'partirElResumen(issue.summary)', cambia: "partirElResumen('')", pruebas: P },
  { fichero: F, busca: 'maxDelTitulo(base)', cambia: 'maxDelTitulo(title)', pruebas: P },
  { fichero: F, busca: "issue.serviceType ?? ''", cambia: 'issue.serviceType', pruebas: P },
  { fichero: F, busca: 'editable, bug', cambia: 'editable: true, bug', pruebas: P },
  { fichero: F, busca: 'catalogoDeLaIssue(catalogo, issue)', cambia: 'catalogoDeLaIssue(catalogo, {})', pruebas: P },
  { fichero: F, busca: 'bug: bugBloqueado(issue)', cambia: 'bug: false', pruebas: P },
];
