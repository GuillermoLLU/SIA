export const MUTANTES = [
  { fichero: '../clicks.js', busca: 'clicks <= 1', cambia: 'clicks < 1', pruebas: ['./clicks.test.js'] },
  { fichero: '../clicks.js', busca: 'clicks <= 1', cambia: 'clicks <= 2', pruebas: ['./clicks.test.js'] },
  { fichero: '../quick-bar.js', busca: "now === k ? 'mt-on' : ''", cambia: "''", pruebas: ['../presets.test.js'] },
  { fichero: '../quick-bar.js', busca: 'aria-pressed="${now === k}"', cambia: 'aria-pressed="${now !== k}"', pruebas: ['../presets.test.js'] },
  { fichero: '../quick-bar.js', busca: "${now === k ? '' : ' data-tip", cambia: "${now !== k ? '' : ' data-tip", pruebas: ['../presets.test.js'] },
  { fichero: '../equipo/activity.js', busca: `sel?.includes(d.day) ? ' data-marca="dia-elegido"' : ''`, cambia: "''", pruebas: ['../equipo/activity.test.js'] },
  { fichero: '../equipo/activity.js', busca: 'sel?.includes(d.day) ?', cambia: '!sel?.includes(d.day) ?', pruebas: ['../equipo/activity.test.js'] },
  { fichero: '../equipo/team.js', busca: ' data-marca="volumen-por-dia"', cambia: '', pruebas: ['../equipo/team.test.js'] },
  { fichero: "../format.js", busca: "if (v == null) return '\u2014';", cambia: "if (v != null) return '\u2014';", pruebas: ["../format.test.js"] },
  { fichero: "../format.js", busca: "duracion(Math.abs(v))", cambia: "duracion(v)", pruebas: ["../format.test.js"] },
  { fichero: "../format.js", busca: "texto === '0 min' ? texto", cambia: "texto !== '0 min' ? texto", pruebas: ["../format.test.js"] },
  { fichero: "../format.js", busca: "`${v > 0 ? '+' : '\u2212'}${texto}`", cambia: "`${v > 0 ? '\u2212' : '+'}${texto}`", pruebas: ["../format.test.js"] },
];
