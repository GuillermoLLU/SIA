const G = '../ayudantes-guion.js';
const R = ['./guion.test.js'];

export const MUTANTES = [
  { fichero: G, busca: '(conSesion ?', cambia: '(!conSesion ?', pruebas: R },
  { fichero: G, busca: 'login: USUARIO_DE_REVISION', cambia: "login: 'otra'", pruebas: R },
  { fichero: G, busca: 'success: false, error', cambia: 'success: true, error', pruebas: R },
  { fichero: G, busca: 'content: LO_QUE_DICE', cambia: "content: ''", pruebas: R },
  { fichero: G, busca: '`User selected: ${respuesta}`', cambia: '`User selected: `', pruebas: R },
  { fichero: G, busca: 'requestId: `pide-${n}`, toolCallId', cambia: 'requestId: `pide`, toolCallId', pruebas: R },
  { fichero: G, busca: 'id: PREGUNTA, method', cambia: 'id: 71, method', pruebas: R },
  { fichero: G, busca: '  ACABADO,\n', cambia: '', pruebas: R },
  { fichero: G, busca: 'choices: OPCIONES } }],', cambia: 'choices: [] } }],', pruebas: R },
  { fichero: G, busca: '`acaba-${n}`', cambia: '`acaba`', pruebas: R },
  { fichero: G, busca: 'primera ? `', cambia: '!primera ? `', pruebas: R },
  { fichero: G, busca: '${primera[1]}', cambia: '${primera[0]}', pruebas: R },
  { fichero: G, busca: '${PROPUESTA_DE_REVISION}', cambia: '', pruebas: R },
  { fichero: G, busca: ': \'NINGUNA', cambia: ': \'OTRA', pruebas: R },
  { fichero: '../ayudantes.js', busca: '.some((linea) =>', cambia: '.every((linea) =>', pruebas: ['./salir.test.js'] },
  { fichero: '../ayudantes.js', busca: 'linea.trim() === ORDEN_DE_SALIR', cambia: 'linea === ORDEN_DE_SALIR', pruebas: ['./salir.test.js'] },
  { fichero: '../ayudantes.js', busca: '=== ORDEN_DE_SALIR', cambia: '!== ORDEN_DE_SALIR', pruebas: ['./salir.test.js'] },
];
