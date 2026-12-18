import { ESTADO } from '../compartido/constantes.js';
import { FUERA_DE_LA_FOTO } from './constantes.js';

export const estadoDe = (nodo) => (nodo.inPhoto ? ESTADO[nodo.status] || nodo.status : FUERA_DE_LA_FOTO);

export const centroDe = (nodo) => nodo.center || '—';

export const sePuedeQuitar = (id, familia, hija) => familia.parent.id === id || hija.id === id;

export const sePuedeAbrir = (nodo, id) => nodo.inPhoto && nodo.id !== id;

export const vaSola = (familia, mia) => mia && familia === null;
