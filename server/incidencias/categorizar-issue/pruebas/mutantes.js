const C = ['./categorizacion.test.js'];
const G = ['./categorizar.test.js'];
const F = '../ayudantes.js';
const FG = '../ayudantes-categorizar.js';

export const MUTANTES = [
  { fichero: F, busca: '!Array.isArray(lista) || ', cambia: '', pruebas: C },
  { fichero: F, busca: 'lista.length !== cuantos', cambia: 'false', pruebas: C },
  { fichero: F, busca: "String(valor ?? '').trim()", cambia: "String(valor ?? '')", pruebas: C },
  { fichero: F, busca: "String(valor ?? '')", cambia: 'String(valor)', pruebas: C },
  { fichero: F, busca: '  if (!esObjeto(cuerpo)) throw conEstado(400, NO_VALIDA);', cambia: '', pruebas: C },
  { fichero: F, busca: "String(cuerpo.title ?? '').trim()", cambia: "String(cuerpo.title ?? '')", pruebas: C },
  { fichero: F, busca: "String(cuerpo.title ?? '')", cambia: 'String(cuerpo.title)', pruebas: C },
  { fichero: F, busca: 'valores[k] || null', cambia: 'valores[k]', pruebas: C },
  { fichero: F, busca: 'if (faltan.length)', cambia: 'if (false)', pruebas: C },
  { fichero: F, busca: "faltan.join(', ')", cambia: "faltan.join(' ')", pruebas: C },
  { fichero: F, busca: ', ...nivelesQueFaltan(catalogo.operational, operational, ETIQUETAS_OPERACIONALES)', cambia: '', pruebas: C },
  { fichero: F, busca: 'title.length > maxDelTitulo(base)', cambia: 'title.length >= maxDelTitulo(base)', pruebas: C },
  { fichero: F, busca: 'resumenCon(base, title)', cambia: 'resumenCon(resumen, title)', pruebas: C },
  { fichero: FG, busca: 'const campos = categorizacionLimpia(cuerpo);', cambia: 'const campos = cuerpo;', pruebas: G },
  { fichero: FG, busca: '  if (!catalogo) throw conEstado(409, SIN_REMEDY);', cambia: '', pruebas: G },
  { fichero: FG, busca: 'catalogoDeLaIssue(catalogo, issue)', cambia: 'catalogoDeLaIssue(catalogo, {})', pruebas: G },
  { fichero: FG, busca: 'if (problema) ', cambia: 'if (false) ', pruebas: G },
  { fichero: FG, busca: 'campos.operational[0]', cambia: "''", pruebas: G },
  { fichero: FG, busca: 'enRemedy.cambiar(id,', cambia: "enRemedy.cambiar('INC0',", pruebas: G },
  { fichero: FG, busca: ', issue.summary)', cambia: ", '')", pruebas: G },
];
