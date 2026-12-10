export const COLORES = { bg: '#1', surface: '#2', border: '#3', text: '#4', textLow: '#5', accent: '#6', scrollbar: '#7', focus: '#8', danger: '#9', warning: '#a', success: '#b', series2: '#c' };
export const VARIABLES = {
  '--bg': '#1', '--surface': '#2', '--border': '#3', '--text': '#4', '--text-low': '#5', '--accent': '#6', '--scrollbar': '#7',
  '--focus': '#8', '--danger': '#9', '--warning': '#a', '--success': '#b', '--series2': '#c',
};
export const SIN_VALOR = Object.fromEntries(Object.keys(VARIABLES).map((k) => [k, undefined]));
