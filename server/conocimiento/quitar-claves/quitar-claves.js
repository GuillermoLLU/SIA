import { enCola } from '../compartido/cola.js';
import { quitar } from './ayudantes.js';

export const crearQuitarClaves = (platform) => (jwt, id) => enCola(() => quitar(platform, jwt, id));
