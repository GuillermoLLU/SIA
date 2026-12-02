import '../compartido/markdown.css';
import './hilo.css';
import { filasDe } from './ayudantes-filas.js';
import { alPulsar, pintar } from './ayudantes-pintar.js';

export const crearHilo = ({ casa, urlDe, tarjetas }) => {
  const e = { casa, urlDe, tarjetas, puestas: new Map() };
  casa.addEventListener('click', (evento) => alPulsar(e, evento));
  return {
    pintar: (piezas, pedidos) => {
      const filas = filasDe(piezas, pedidos);
      pintar(e, filas);
      return filas;
    },
  };
};
