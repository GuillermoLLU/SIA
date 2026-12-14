import { esUnClicDeMas } from '../../ui/doble-clic.js';

export const alPulsarLaCriticidad = (alCambiarCriticidad, evento) => {
  if (evento.target.closest('[data-marca="cambiar-criticidad"]') && !esUnClicDeMas(evento)) alCambiarCriticidad();
};
