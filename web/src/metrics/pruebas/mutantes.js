export const MUTANTES = [
  { fichero: '../clicks.js', busca: 'clicks <= 1', cambia: 'clicks < 1', pruebas: ['./clicks.test.js'] },
  { fichero: '../clicks.js', busca: 'clicks <= 1', cambia: 'clicks <= 2', pruebas: ['./clicks.test.js'] },
  { fichero: '../quick-bar.js', busca: "now === k ? 'mt-on' : ''", cambia: "''", pruebas: ['../presets.test.js'] },
  { fichero: '../quick-bar.js', busca: 'aria-pressed="${now === k}"', cambia: 'aria-pressed="${now !== k}"', pruebas: ['../presets.test.js'] },
  { fichero: '../quick-bar.js', busca: "${now === k ? '' : ' data-tip", cambia: "${now !== k ? '' : ' data-tip", pruebas: ['../presets.test.js'] },
  { fichero: '../phases.js', busca: "C.fl[i] & BAD_ESCALATION ? 'bad' : C.fl[i] & JIRA_OPEN", cambia: "C.fl[i] & CLOSED_BEFORE_JIRA ? 'bad' : C.fl[i] & JIRA_OPEN", pruebas: ['./phases-out.test.js', '../phases.test.js'] },
  { fichero: '../phases.js', busca: "C.fl[i] & CLOSED_BEFORE_JIRA ? 'early'", cambia: "C.fl[i] & BAD_ESCALATION ? 'early'", pruebas: ['./phases-out.test.js', '../phases.test.js'] },
  { fichero: '../phases.js', busca: "out[the === PREVIOUS ? 'previous' : C.fl[i] & BAD_ESCALATION ? 'bad' : 'none']", cambia: "out[the === PREVIOUS ? 'previous' : 'none']", pruebas: ['./phases-out.test.js', '../phases.test.js'] },
  { fichero: '../equipo/activity.js', busca: `sel?.includes(d.day) ? ' data-marca="dia-elegido"' : ''`, cambia: "''", pruebas: ['../equipo/activity.test.js'] },
  { fichero: '../equipo/activity.js', busca: 'sel?.includes(d.day) ?', cambia: '!sel?.includes(d.day) ?', pruebas: ['../equipo/activity.test.js'] },
  { fichero: '../equipo/team.js', busca: ' data-marca="volumen-por-dia"', cambia: '', pruebas: ['../equipo/team.test.js'] },
];
