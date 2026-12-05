import { DETALLE } from './constantes.js';

export const pestanaAlAbrir = (estado, id) => (estado.abierta === id ? estado.pestana : DETALLE);
