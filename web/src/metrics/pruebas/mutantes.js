export const MUTANTES = [
  { fichero: "../clicks.js", busca: "clicks <= 1", cambia: "clicks < 1", pruebas: ["./clicks.test.js"] },
  { fichero: "../clicks.js", busca: "clicks <= 1", cambia: "clicks <= 2", pruebas: ["./clicks.test.js"] },
  { fichero: "../quick-bar.js", busca: "now === k ? 'mt-on' : ''", cambia: "''", pruebas: ["../presets.test.js"] },
  { fichero: "../quick-bar.js", busca: "aria-pressed=\"${now === k}\"", cambia: "aria-pressed=\"${now !== k}\"", pruebas: ["../presets.test.js"] },
  { fichero: "../quick-bar.js", busca: "${now === k ? '' : ' data-tip", cambia: "${now !== k ? '' : ' data-tip", pruebas: ["../presets.test.js"] },
  { fichero: "../equipo/activity.js", busca: "sel?.includes(d.day) ? ' data-marca=\"dia-elegido\"' : ''", cambia: "''", pruebas: ["../equipo/activity.test.js"] },
  { fichero: "../equipo/activity.js", busca: "sel?.includes(d.day) ?", cambia: "!sel?.includes(d.day) ?", pruebas: ["../equipo/activity.test.js"] },
  { fichero: "../equipo/team.js", busca: " data-marca=\"volumen-por-dia\"", cambia: "", pruebas: ["../equipo/team.test.js"] },
  { fichero: "../tabs.js", busca: "opts.vsPeriod ? periodos(opts.vsPeriod) : resumen(A)", cambia: "resumen(A)", pruebas: ["../tabs.test.js"] },
  { fichero: "../tabs.js", busca: "opts.vsPeriod ? periodos(opts.vsPeriod) : resumen(A)", cambia: "periodos(opts.vsPeriod)", pruebas: ["../tabs.test.js"] },
  { fichero: "../model.js", busca: "SNAP - C.rep[i] > lim) slaKo++;", cambia: "SNAP - C.rep[i] > lim);", pruebas: ["../model.test.js"] },
];
