import '../compartido/markdown.css';
import './hilo.css';
import { filasDe } from './ayudantes-filas.js';
import { alPulsar, pintar } from './ayudantes-pintar.js';

export const crearHilo = ({ casa, apiBase, tarjetas }) => {
  const e = { casa, apiBase, tarjetas, puestas: new Map() };
  casa.addEventListener('click', (evento) => alPulsar(e, evento));
  return {
    pintar: (piezas, pedidos) => {
      const filas = filasDe(piezas, pedidos);
      pintar(e, filas);
      return filas;
    },
  };
};
