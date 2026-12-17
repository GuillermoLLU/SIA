import { esc } from '../../ui/html.js';
import { centroDe, estadoDe, sePuedeAbrir } from './ayudantes-reglas.js';
import { PAPELERA } from './constantes.js';

export const nodoHtml = (nodo, id, papel, marcas, accion) => `<div class="iss-node${nodo.id === id ? ' is-current' : ''}" data-nodo="${esc(nodo.id)}" data-papel="${papel}"${nodo.id === id ? ' data-actual' : ''}${sePuedeAbrir(nodo, id) ? ` data-abrir="${esc(nodo.id)}" title="Doble clic para abrirla"` : ''}>
            <span class="iss-node-head"><span class="iss-code">${esc(nodo.id)}</span>${marcas}${nodo.id === id ? '<span class="iss-node-tag is-current">La que tratas</span>' : ''}</span>
            <span class="iss-node-data">${esc(estadoDe(nodo))} · Centro ${esc(centroDe(nodo))}</span>${accion}
          </div>`;

export const quitarHtml = (id, hija) => `<button type="button" class="iss-node-remove" data-quitar-relacion data-issue="${esc(id)}" data-child="${esc(hija.id)}" aria-label="Quitar la relación con ${esc(hija.id)}" title="Quitar la relación">${PAPELERA}</button>`;
