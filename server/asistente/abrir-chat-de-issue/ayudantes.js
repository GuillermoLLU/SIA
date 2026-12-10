import { ID } from './constantes.js';

export const idDe = (escrito) => (typeof escrito === 'string' && ID.test(escrito) ? escrito : null);

export const elDe = (chats, id) => [...chats.values()].find(({ meta }) => meta.issue === id);
