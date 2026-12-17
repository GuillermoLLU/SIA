import { ESTADO } from '../compartido/constantes.js';
import { FUERA_DE_LA_FOTO } from './constantes.js';

export const estadoDe = (nodo) => (nodo.inPhoto ? ESTADO[nodo.status] || nodo.status : FUERA_DE_LA_FOTO);

export const centroDe = (nodo) => nodo.center || '—';

export const sePuedeQuitar = (id, familia, hija) => hija.source === 'sia' && (familia.parent.id === id || hija.id === id);

export const papelDeLaRaiz = (familia) => (familia.children.length ? 'padre' : 'sola');

export const sePuedeAbrir = (nodo, id) => nodo.inPhoto && nodo.id !== id;

export const vaSola = (familia, mia) => mia && familia === null;

export const conHijas = (familia, mia) => mia || familia.children.length > 0;

export const conAntecedentes = (familia, mia) => mia || familia.backgrounds.length > 0;

export const actoDeMasHijas = (familia) => (familia.children.length > 0 ? 'recurrence-add' : 'recurrence');
