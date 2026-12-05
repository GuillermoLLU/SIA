import { esc } from '../../ui/html.js';
import { etiquetaDeImagen, pesoDe } from './ayudantes-reglas.js';
import { NUEVA_IMAGEN } from './constantes-iconos.js';
import { ETIQUETA, MAX_IMAGENES } from './constantes.js';

export const fichaHtml = (n) => `<span class="rv-chip" contenteditable="false" draggable="true" data-n="${n}">${etiquetaDeImagen(n)}</span>`;

export const aHtml = (texto) => esc(texto).replaceAll(ETIQUETA, (etiqueta, n) => fichaHtml(n));

const miniatura = (imagen) => `<figure class="rv-img" draggable="true" data-img="${imagen.n}" title="${esc(imagen.name)} · ${pesoDe(imagen.size)}. Arrástrala al texto para colocarla">${imagen.url ? `<img src="${esc(imagen.url)}" alt="" />` : '<span class="rv-img-wait"></span>'}<figcaption>${etiquetaDeImagen(imagen.n)}</figcaption><button type="button" class="rv-img-x" data-img-drop="${imagen.n}" aria-label="Quitar ${etiquetaDeImagen(imagen.n)}">×</button></figure>`;

const paraElCampo = (campo) => (campo ? ` data-for="${campo}"` : '');

const otraImagen = (imagenes, campo) => `<label class="rv-dock-add"><input type="file" accept="image/*" multiple data-file${paraElCampo(campo)} />${NUEVA_IMAGEN}<span>${imagenes.length ? 'Otra imagen' : 'Imágenes'}</span><small>Pulsa, pega o arrastra</small></label>`;

export const muelleHtml = (imagenes, campo, total) => `<aside class="rv-dock" data-images${paraElCampo(campo)}>
      <p class="rv-dock-hint">Suelta aquí las imágenes</p>
      ${imagenes.map(miniatura).join('')}
      ${total < MAX_IMAGENES ? otraImagen(imagenes, campo) : ''}
    </aside>`;
