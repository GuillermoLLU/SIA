import { VALE_MS } from './constantes.js';

export const claveDe = (base) => JSON.stringify([base.id, base.powerKey]);

export const vigente = (guardado, ahora) => guardado !== undefined && ahora - guardado.cuando < VALE_MS;

export const estadoDe = ({ data, error }) => (!error && typeof data === 'object' ? data : null);
