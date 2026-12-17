const G = '../ayudantes-guion.js';
const R = ['./guion.test.js'];
const M = '../ayudantes-manejadores.js';
const I = ['./desenlazar.test.js'];
const Q = ['./quitar-antecedente.test.js'];
const A = ['./anular.test.js'];

export const MUTANTES = [
  { fichero: G, busca: '(conSesion ?', cambia: '(!conSesion ?', pruebas: R },
  { fichero: G, busca: 'login: USUARIO_DE_REVISION', cambia: "login: 'otra'", pruebas: R },
  { fichero: G, busca: 'success: false, error', cambia: 'success: true, error', pruebas: R },
  { fichero: G, busca: 'content: LO_QUE_DICE', cambia: "content: ''", pruebas: R },
  { fichero: G, busca: '`User selected: ${respuesta}`', cambia: '`User selected: `', pruebas: R },
  { fichero: G, busca: 'requestId: `pide-${n}`, toolCallId', cambia: 'requestId: `pide`, toolCallId', pruebas: R },
  { fichero: G, busca: 'id: PREGUNTA, method', cambia: 'id: 71, method', pruebas: R },
  { fichero: G, busca: '  ACABADO,', cambia: '', pruebas: R },
  { fichero: G, busca: 'choices: OPCIONES } }],', cambia: 'choices: [] } }],', pruebas: R },
  { fichero: G, busca: '`acaba-${n}`', cambia: '`acaba`', pruebas: R },
  { fichero: M, busca: '...estado.anuladas.map((anulada) => ({ ...anulada, cut: true }))', cambia: '', pruebas: A },
  { fichero: M, busca: '![padre, hija].includes(issue) ||', cambia: 'false ||', pruebas: A },
  { fichero: M, busca: 'anulada.parent_id === padre && anulada.child_id === hija', cambia: 'false', pruebas: A },
  { fichero: M, busca: 'estado.anuladas.push({ parent_id: padre, child_id: hija });', cambia: '', pruebas: A },
  { fichero: M, busca: 'nuevaNota(estado, padre, yo', cambia: 'nuevaNota(estado, hija, yo', pruebas: A },
  { fichero: M, busca: 'alguno.owner_id === duena && alguno.background_id === antecedente', cambia: 'alguno.owner_id === duena', pruebas: Q },
  { fichero: M, busca: 'alguno.owner_id === duena && alguno.background_id === antecedente', cambia: 'alguno.background_id === antecedente', pruebas: Q },
  { fichero: M, busca: 'alguno !== guardado', cambia: 'alguno === guardado', pruebas: Q },
  { fichero: M, busca: 'nuevaNota(estado, duena, yo', cambia: 'nuevaNota(estado, issue, yo', pruebas: Q },
  { fichero: M, busca: 'alguno.child_id === hija && [alguno.child_id', cambia: 'alguno.child_id !== hija && [alguno.child_id', pruebas: I },
  { fichero: M, busca: 'alguno !== enlace', cambia: 'alguno === enlace', pruebas: I },
  { fichero: M, busca: 'nuevaNota(estado, hija, yo, { kind: \'note\', body: `Corrección: ya no es hija de ${enlace', cambia: 'nuevaNota(estado, issue, yo, { kind: \'note\', body: `Corrección: ya no es hija de ${enlace', pruebas: I },
  { fichero: M, busca: 'nuevaNota(estado, enlace.parent_id, yo', cambia: 'nuevaNota(estado, hija, yo', pruebas: I },
];
