import { informeHtml } from './ayudantes-informe.js';

export const documentoDe = (partes, vars) => informeHtml(partes, {
  estilos: [...document.querySelectorAll('style, link[rel="stylesheet"]')].map((nodo) => nodo.outerHTML).join('\n'),
  vars,
  base: document.baseURI,
});
