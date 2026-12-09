import { TEMAS } from './constantes.js';

export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];

export const elOtroTema = (id) => TEMAS.find((t) => !t.dark === !!temaDe(id).dark);

export const variablesDe = (ui) => ({
  '--bg': ui.bg, '--surface': ui.surface, '--border': ui.border, '--text': ui.text, '--text-low': ui.textLow, '--accent': ui.accent, '--scrollbar': ui.scrollbar,
  '--focus': ui.focus, '--danger': ui.danger, '--warning': ui.warning, '--success': ui.success, '--series2': ui.series2,
});
