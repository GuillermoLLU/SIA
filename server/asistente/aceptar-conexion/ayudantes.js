import { AQUI } from './constantes.js';

export const tokenDe = (url) => (URL.canParse(url, AQUI) ? new URL(url, AQUI).searchParams.get('a') : null);
