import { familiaDe } from './ayudantes-familia.js';
import { CONTENIDO, HUECO } from './constantes.js';

export const abrirHueco = (raiz, id) => {
  const bloque = familiaDe(raiz, id);
  if (!bloque) return null;
  bloque.querySelector(CONTENIDO).hidden = true;
  const hueco = bloque.querySelector(HUECO);
  hueco.hidden = false;
  return hueco;
};

export const cerrarHueco = (raiz, id) => {
  const bloque = familiaDe(raiz, id);
  if (!bloque) return;
  bloque.querySelector(CONTENIDO).hidden = false;
  const hueco = bloque.querySelector(HUECO);
  hueco.hidden = true;
  hueco.innerHTML = '';
};
