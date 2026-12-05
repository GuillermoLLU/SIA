import { alDia } from './ayudantes.js';

export const crearNecesitaEsquema = (estadoDeLaBase) => async (base) => !alDia(await estadoDeLaBase(base));
