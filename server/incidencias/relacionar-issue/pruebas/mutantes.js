const R = ['./reglas.test.js'];
const E = ['./enlace.test.js'];
const REGLAS = '../ayudantes-reglas.js';
const ENLACE = '../ayudantes-enlace.js';

export const MUTANTES = [
  { fichero: REGLAS, busca: '  if (!conTexto(otra)) return SIN_CODIGO;\n', cambia: '', pruebas: R },
  { fichero: REGLAS, busca: 'otra.trim()', cambia: 'otra', pruebas: R },
  { fichero: REGLAS, busca: '!ID_DE_ISSUE.test(codigo)', cambia: 'false', pruebas: R },
  { fichero: REGLAS, busca: 'codigo === id', cambia: 'codigo !== id', pruebas: R },
  { fichero: REGLAS, busca: '!porId.has(codigo)', cambia: 'false', pruebas: R },
  { fichero: REGLAS, busca: '.some((cual)', cambia: '.every((cual)', pruebas: R },
  { fichero: REGLAS, busca: 'porId.get(cual).status === CERRADA', cambia: 'porId.get(cual).status !== CERRADA', pruebas: R },
  { fichero: REGLAS, busca: '? ESTA_CERRADA : null', cambia: '? null : ESTA_CERRADA', pruebas: R },
  { fichero: REGLAS, busca: 'mia && suya', cambia: 'mia || suya', pruebas: R },
  { fichero: REGLAS, busca: 'mia.parent.id === suya.parent.id', cambia: 'mia.parent.id !== suya.parent.id', pruebas: R },
  { fichero: REGLAS, busca: '(mia ?? suya)', cambia: '(mia)', pruebas: R },
  { fichero: REGLAS, busca: '  if (!padre) return null;\n', cambia: '', pruebas: R },
  { fichero: REGLAS, busca: '  if (!padre.inPhoto) return PADRE_FUERA;\n', cambia: '', pruebas: R },
  { fichero: REGLAS, busca: 'padre.status === CERRADA', cambia: 'padre.status !== CERRADA', pruebas: R },
  { fichero: REGLAS, busca: 'a.reported.localeCompare(b.reported)', cambia: 'b.reported.localeCompare(a.reported)', pruebas: R },
  { fichero: REGLAS, busca: ' || a.id.localeCompare(b.id)', cambia: '', pruebas: R },
  { fichero: REGLAS, busca: ' || a.id.localeCompare(b.id)', cambia: ' || b.id.localeCompare(a.id)', pruebas: R },
  { fichero: ENLACE, busca: '  if (delCodigo) return { error: delCodigo };\n', cambia: '', pruebas: E },
  { fichero: ENLACE, busca: 'const codigo = otra.trim();', cambia: 'const codigo = otra;', pruebas: E },
  { fichero: ENLACE, busca: 'familiaDe(id, issues, deSia)', cambia: 'null', pruebas: E },
  { fichero: ENLACE, busca: 'familiaDe(codigo, issues, deSia)', cambia: 'null', pruebas: E },
  { fichero: ENLACE, busca: '  if (deLasFamilias) return { error: deLasFamilias };\n', cambia: '', pruebas: E },
  { fichero: ENLACE, busca: '{ padre: mia.parent.id, hija: codigo }', cambia: '{ padre: codigo, hija: mia.parent.id }', pruebas: E },
  { fichero: ENLACE, busca: '{ padre: suya.parent.id, hija: id }', cambia: '{ padre: id, hija: suya.parent.id }', pruebas: E },
  { fichero: ENLACE, busca: '.sort(porNacimiento)', cambia: '', pruebas: E },
  { fichero: ENLACE, busca: '{ padre: padre.id, hija: hija.id }', cambia: '{ padre: hija.id, hija: padre.id }', pruebas: E },
];
