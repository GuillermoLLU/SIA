import { esc } from '../../ui/html.js';
import { ORDENAR } from './constantes.js';

const nombreDe = (opciones, clave) => opciones.find(([opcion]) => opcion === clave)?.[1] ?? clave;

const ficha = (opciones, clave, i, varias) => `<span class="mt-chip${varias ? ' mt-chip-move' : ''}" data-key="${esc(clave)}"${varias ? ` draggable="true" tabindex="0" title="${ORDENAR}"` : ''}>${varias ? `<b class="mt-chip-n">${i + 1}</b>` : ''}${esc(nombreDe(opciones, clave))}${varias ? `<button data-drop="${esc(clave)}" title="Quitar del informe" aria-label="Quitar ${esc(nombreDe(opciones, clave))}">×</button>` : ''}</span>`;

const opcion = ([clave, nombre], anadiendo) => `<li role="option" data-add-opt="${esc(clave)}" aria-selected="${anadiendo.has(clave)}" class="${anadiendo.has(clave) ? 'mt-on' : ''}"><i class="mt-check"></i>${esc(nombre)}</li>`;

export const anadirTexto = (anadiendo) => `Añadir${anadiendo.size ? ` (${anadiendo.size})` : ''}`;

const anadir = (resto, anadiendo) => `<div class="pick inline mt-preview-add" data-add-pick><button type="button" class="mt-btn mt-plus" data-add-btn aria-haspopup="listbox" aria-expanded="false" title="Añadir pestañas" aria-label="Añadir pestañas">+</button>
        <ul class="pick-list" data-marca="lista-de-pestanas" role="listbox" aria-multiselectable="true" hidden>${resto.map((o) => opcion(o, anadiendo)).join('')}<li role="presentation" class="mt-preview-add-foot"><button type="button" class="mt-btn mt-primary" data-add-apply ${anadiendo.size ? '' : 'disabled'}>${anadirTexto(anadiendo)}</button></li></ul></div>`;

export const barraDePestanas = ({ opciones, claves, anadiendo }) => {
  const resto = opciones.filter(([clave]) => !claves.includes(clave)), varias = claves.length > 1;
  return `<span class="mt-preview-tabs-l">Pestañas:</span>${claves.map((clave, i) => ficha(opciones, clave, i, varias)).join('')}
      ${resto.length ? anadir(resto, anadiendo) : ''}`;
};

export const moverA = (claves, clave, delante) => {
  if (clave === delante) return claves;
  const resto = claves.filter((x) => x !== clave), sitio = delante === undefined ? resto.length : resto.indexOf(delante);
  return [...resto.slice(0, sitio), clave, ...resto.slice(sitio)];
};

export const correrUna = (claves, clave, paso) => {
  const j = claves.indexOf(clave) + paso;
  if (j < 0 || j >= claves.length) return claves;
  const resto = claves.filter((x) => x !== clave);
  return [...resto.slice(0, j), clave, ...resto.slice(j)];
};
