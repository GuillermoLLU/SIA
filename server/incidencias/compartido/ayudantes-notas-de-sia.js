import { claveDe } from './ayudantes-notas.js';
import { MINUTO_DE_MADRID } from './constantes-notas.js';

export const esDelMetodo = (nota) => nota.visibility !== 'private' && claveDe(`[${nota.tag}]`) !== null;

export const comoNotaDeRemedy = (nota) => ({ at: MINUTO_DE_MADRID.format(new Date(nota.created_at)), who: nota.author_name, text: `[${nota.tag}] ${nota.body}` });
