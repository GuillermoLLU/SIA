import './buscar-en-la-conversacion.css';
import { alAtajo, alPulsar, alTeclear, buscar, cerrar, repasar } from './ayudantes-busqueda.js';
import { piezas } from './ayudantes.js';

export const crearBusqueda = ({ casa, hilo, alCerrar }) => {
  const e = piezas({ casa, hilo, alCerrar });
  const atajo = (evento) => alAtajo(e, evento);
  e.campo.addEventListener('input', () => buscar(e));
  e.campo.addEventListener('keydown', (evento) => alTeclear(e, evento));
  e.barra.addEventListener('click', (evento) => alPulsar(e, evento));
  document.addEventListener('keydown', atajo, true);
  return {
    repasar: () => repasar(e),
    quitar: () => {
      cerrar(e);
      document.removeEventListener('keydown', atajo, true);
    },
  };
};
