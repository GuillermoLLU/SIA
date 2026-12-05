import '../compartido/codigo.css';
import '../compartido/linea.css';
import '../compartido/vista.css';
import './ver-backlog.css';
import { alBuscar, alElegirRegla, alPulsar, ensenar, pintar, ponerseAlDia } from './ayudantes-backlog.js';
import { BASICA, SIN_FILTRO } from './constantes.js';

export const crearBacklog = (raiz, { api, avisar, lateral, alPulsarFila }) => {
  const b = { raiz, api, avisar, lateral, alPulsarFila, datos: null, filtro: { ...SIN_FILTRO }, ahora: new Date(), cargando: false, regla: BASICA };
  raiz.addEventListener('input', (e) => alBuscar(b, e));
  raiz.addEventListener('input', (e) => alElegirRegla(b, e));
  raiz.addEventListener('click', (e) => alPulsar(b, e));
  return {
    ensenar: () => ensenar(b),
    pintar: () => pintar(b),
    ponerseAlDia: () => ponerseAlDia(b),
  };
};
