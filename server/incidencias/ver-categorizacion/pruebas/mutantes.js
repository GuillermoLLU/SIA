const P = ['./categorizacion.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: 'partirElResumen(issue.summary)', cambia: "partirElResumen('')", pruebas: P },
  { fichero: F, busca: 'maxDelTitulo(base)', cambia: 'maxDelTitulo(title)', pruebas: P },
  { fichero: F, busca: "issue.serviceType ?? ''", cambia: 'issue.serviceType', pruebas: P },
  { fichero: F, busca: 'editable, catalog', cambia: 'editable: true, catalog', pruebas: P },
  { fichero: F, busca: 'catalogoPara(catalogo, issue.serviceType)', cambia: "catalogoPara(catalogo, '')", pruebas: P },
];
