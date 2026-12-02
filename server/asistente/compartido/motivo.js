import { MAX_MOTIVO, NO_INSTALADO } from './constantes.js';

export const motivoDe = ({ message }) => (message.includes('ENOENT') ? NO_INSTALADO : message.slice(0, MAX_MOTIVO));
