import { alEscape, cerrar } from './ayudantes-cierre.js';
import { alApretar, alPulsar, elegir, reasignar, traspasar, traspasarVarias } from './ayudantes-ventanas.js';

export const crearVentanas = (raiz, { asistentes, laIssue, laMesa, entradasDeSeguimiento, avisar }) => {
  const v = { raiz, asistentes, laIssue, laMesa, entradasDeSeguimiento, avisar, apretoDentro: false };
  v.alCerrar = () => cerrar(v);
  v.alEscape = () => alEscape(v);
  raiz.addEventListener('mousedown', (e) => alApretar(v, e));
  raiz.addEventListener('click', (e) => alPulsar(v, e));
  return {
    elegir: (clave) => elegir(v, clave),
    traspasar: (id) => traspasar(v, id),
    reasignar: (id) => reasignar(v, id),
    traspasarVarias: () => traspasarVarias(v),
    cerrar: v.alCerrar,
  };
};
