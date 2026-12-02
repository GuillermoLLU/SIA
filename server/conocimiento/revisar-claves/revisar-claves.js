import { enCola } from '../compartido/cola.js';
import { revisar } from './ayudantes.js';

export const crearRevisarClaves = (platform) => (jwt) => enCola(() => revisar(platform, jwt));
