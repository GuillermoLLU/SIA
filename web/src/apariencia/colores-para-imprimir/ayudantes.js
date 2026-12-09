import { elOtroTema, temaDe, variablesDe } from '../compartido/ayudantes-temas.js';

export const variablesClaras = (id) => {
  const actual = temaDe(id), claro = actual.dark ? elOtroTema(actual.id) : actual;
  return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join('; ');
};
