import { actoDeMasHijas } from './ayudantes-reglas.js';

export const masHijasHtml = (familia) => `<li class="iss-tree-child"><button type="button" class="iss-plus" data-act="${actoDeMasHijas(familia)}" data-marca="anadir-hijas" aria-label="Añadir hijas" title="Añadir hijas"><span>+</span></button></li>`;
