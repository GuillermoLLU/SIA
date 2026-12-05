import { MS_POR_MINUTO } from '../compartido/constantes-tiempo.js';

export const diaDe = (minuto, base) => new Date(base + minuto * MS_POR_MINUTO).toISOString().slice(0, 10);
