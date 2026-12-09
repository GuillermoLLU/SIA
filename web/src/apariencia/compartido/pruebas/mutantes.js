export const MUTANTES = [
  { fichero: "../ayudantes-temas.js", busca: "'--bg': ui.bg, '--surface': ui.surface, '--border': ui.border, '--text': ui.text, '--text-low': ui.textLow, '--accent': ui.accent, '--scrollbar': ui.scrollbar,", cambia: "'--bg': ui.surface, '--surface': ui.surface, '--border': ui.border, '--text': ui.text, '--text-low': ui.textLow, '--accent': ui.accent, '--scrollbar': ui.scrollbar,", pruebas: ["./temas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "'--focus': ui.focus, '--danger': ui.danger, '--warning': ui.warning, '--success': ui.success, '--series2': ui.series2,", cambia: "'--focus': ui.focus, '--danger': ui.danger, '--warning': ui.warning, '--success': ui.success, '--series2': ui.success,", pruebas: ["./temas.test.js"] },
];
