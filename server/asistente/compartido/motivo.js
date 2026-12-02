import { NO_INSTALADO } from './constantes.js';
import { enUnaLinea } from './en-una-linea.js';

export const motivoDe = ({ message }) => (message.includes('ENOENT') ? NO_INSTALADO : enUnaLinea(message));
