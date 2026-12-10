import { variablesDe } from '../compartido/ayudantes-temas.js';

export const pintarLasVariables = (ui) => {
  for (const [nombre, valor] of Object.entries(variablesDe(ui))) document.documentElement.style.setProperty(nombre, valor);
};
