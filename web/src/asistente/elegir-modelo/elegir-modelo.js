import './elegir-modelo.css';
import { alElegir, alEscapar, alPulsarFicha, alPulsarFuera, cerrar, pintar } from './ayudantes-menu.js';
import { piezas } from './ayudantes.js';

export const crearElegirModelo = ({ casa, pie, mandar }) => {
  const e = piezas({ casa, pie, mandar });
  const fuera = (evento) => alPulsarFuera(e, evento);
  const escape = (evento) => alEscapar(e, evento);
  e.modelo.addEventListener('click', () => alPulsarFicha(e, e.modelo));
  e.esfuerzo.addEventListener('click', () => alPulsarFicha(e, e.esfuerzo));
  e.menu.addEventListener('click', (evento) => alElegir(e, evento));
  document.addEventListener('click', fuera);
  document.addEventListener('keydown', escape);
  pintar(e);
  return {
    poner: (meta) => {
      e.meta = { ...e.meta, ...meta };
      pintar(e);
    },
    quitar: () => {
      cerrar(e);
      document.removeEventListener('click', fuera);
      document.removeEventListener('keydown', escape);
    },
  };
};
