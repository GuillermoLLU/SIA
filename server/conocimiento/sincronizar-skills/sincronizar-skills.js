import { bajar } from './ayudantes.js';

export const crearSincronizarSkills = ({ ultimas, ...dependencias }) => async (base) => {
  if (!base) return;
  try {
    await bajar(dependencias, base);
    ultimas.set(base.id, Date.now());
  } catch (error) {
    console.error(`[sia] sync de skills de «${base.name}» falló (sigo con la copia local): ${error.message}`);
  }
};
