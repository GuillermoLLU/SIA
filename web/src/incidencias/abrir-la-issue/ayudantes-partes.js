import { esMia } from './ayudantes-reglas.js';
import { PENDIENTE } from './constantes.js';

export const partesDe = (a, { issue: i, sameCenter, timeline }, ahora) => {
  const mia = esMia(i, a.laMesa());
  const p = a.piezas;
  const pendiente = i.status === PENDIENTE;
  const conversacion = a.seguimiento.mostrar(i, timeline);
  return {
    issue: i,
    delMismoCentro: sameCenter,
    pestanaDeSeguimiento: a.seguimiento.pestana(),
    seguimiento: conversacion,
    barra: p.barra(i),
    datos: p.datos(i, ahora),
    detalle: p.detalle(i),
    categorizacion: p.categorizacion(i),
    relacionadas: p.relacionadas(i, sameCenter, ahora),
    cabecera: pendiente ? p.cabeceraEscalada(i, mia) : p.cabecera(i, mia),
    grandes: pendiente ? p.grandes(i, ahora, mia) : '',
  };
};
