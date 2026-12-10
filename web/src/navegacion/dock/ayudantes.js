import { destinos } from '../compartido/ayudantes-vistas.js';

export const llevaDock = (persona) => destinos(persona).length > 1;
