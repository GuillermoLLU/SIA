import { huella } from '../compartido/huella.js';

export const tokenDe = (tokens, visibilidad) => (visibilidad ? tokens.find((token) => huella(token) === visibilidad) : null);
