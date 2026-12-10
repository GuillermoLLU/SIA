import { AQUI } from './constantes.js';

export const tokenDe = (url) => new URL(url, AQUI).searchParams.get('a');

export const tieneLaVista = (contexto, vista) => Array.isArray(contexto?.user?.views) && contexto.user.views.includes(vista);
