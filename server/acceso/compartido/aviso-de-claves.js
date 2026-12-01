import { AVISO_DE_CLAVES } from './constantes.js';

export const avisoDeClaves = (problemas) => (problemas.length ? { warning: `${AVISO_DE_CLAVES}${problemas[0]}` } : {});
