import { haPasado } from './ayudantes.js';

export const crearPonerAlDiaSkills = (sincronizar, ultimas) => (base) => {
  if (base && haPasado(ultimas.get(base.id), Date.now())) sincronizar(base);
};
