import { abrirDetalle } from './ayudantes-detalle.js';
import { AYUDA_DEL_DESTINO } from './constantes.js';

export const ayudaParaElegir = (e) => e.avisar(AYUDA_DEL_DESTINO);

export const ayudaDelDestino = (e, boton, evento) => {
  evento.preventDefault();
  e.avisar(`Aquí irá qué cubre ${e.destinos.find((destino) => destino.id === boton.dataset.destHelp).name}: la documentación está por hacer.`);
};

export const verDetalle = (e, f, boton, evento) => {
  evento.preventDefault();
  abrirDetalle(e, f, boton.dataset.ticketDetail);
};
