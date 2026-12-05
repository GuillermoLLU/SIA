import { enCola } from '../compartido/cola.js';
import { ponerAlDia } from './ayudantes.js';

export const crearPonerAlDiaClaves = (platform) => (jwt, id) => enCola(() => ponerAlDia(platform, jwt, id));
