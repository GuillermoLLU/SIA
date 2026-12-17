import { esc } from '../../ui/html.js';
import { contenidoHtml } from './ayudantes-contenido.js';
import { vaSola } from './ayudantes-reglas.js';
import { CONTENIDO, FAMILIA } from './constantes.js';

export const familiaHtml = (id, familia, mia) => `<section class="iss-family${vaSola(familia, mia) ? ' is-solo' : ''}" data-marca="familia" data-issue="${esc(id)}">
      <div class="iss-family-content" data-marca="contenido-de-la-familia">${contenidoHtml(id, familia, mia)}</div>
      <div class="iss-family-search" data-marca="hueco-de-busqueda" hidden></div>
    </section>`;

export const familiaDe = (raiz, id) => [...raiz.querySelectorAll(FAMILIA)].find((elemento) => elemento.dataset.issue === id);

export const repintarFamilia = (raiz, id, familia) => {
  const bloque = familiaDe(raiz, id);
  if (!bloque) return;
  bloque.classList.toggle('is-solo', vaSola(familia, true));
  bloque.querySelector(CONTENIDO).innerHTML = contenidoHtml(id, familia, true);
};
