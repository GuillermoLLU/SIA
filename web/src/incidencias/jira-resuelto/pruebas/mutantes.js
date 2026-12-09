const R = ['./reglas.test.js'];
const V = ['./vista.test.js'];
const FR = '../ayudantes-reglas.js';
const FV = '../ayudantes-vista.js';

export const MUTANTES = [
  { fichero: FR, busca: 'if (hecho.warning) return hecho.warning;', cambia: '', pruebas: R },
  { fichero: FR, busca: "if (modo === 'diagnose') return", cambia: 'if (false) return', pruebas: R },
  { fichero: FR, busca: "hecho.started ? '; vuelve a En curso' : ''", cambia: "''", pruebas: R },
  { fichero: FR, busca: "hecho.jira === 'reopened' ?", cambia: 'false ?', pruebas: R },
  { fichero: FV, busca: "(valor ? `<div>", cambia: '(true ? `<div>', pruebas: V },
  { fichero: FV, busca: "c.at ? ` · ${cuando(c.at)}` : ''", cambia: "''", pruebas: V },
  { fichero: FV, busca: "if (!j) return", cambia: 'if (false) return', pruebas: V },
  { fichero: FV, busca: 'esc(j.jiraError || SIN_JIRA)', cambia: 'esc(j.jiraError)', pruebas: V },
  { fichero: FV, busca: "d.resolved ? ` · resuelto el", cambia: "false ? ` · resuelto el", pruebas: V },
  { fichero: FV, busca: "j.url ? ` · <a", cambia: "true ? ` · <a", pruebas: V },
  { fichero: FV, busca: "cierre ? comentarioHtml(cierre, 'Comentario de cierre · ')", cambia: "false ? comentarioHtml(cierre, 'Comentario de cierre · ')", pruebas: V },
  { fichero: FV, busca: 'd.team || d.project', cambia: 'd.team', pruebas: V },
  { fichero: FV, busca: "d.assignee || 'Nadie'", cambia: 'd.assignee', pruebas: V },
  { fichero: FV, busca: 'd.created && cuando(d.created)', cambia: 'cuando(d.created)', pruebas: V },
  { fichero: FV, busca: "esc(d.description || 'Sin descripción.')", cambia: 'esc(d.description)', pruebas: V },
  { fichero: FV, busca: 'd.total > d.comments.length ?', cambia: 'false ?', pruebas: V },
  { fichero: FV, busca: 'esc(id)', cambia: 'id', pruebas: V },
];
