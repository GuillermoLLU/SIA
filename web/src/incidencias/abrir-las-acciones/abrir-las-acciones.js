import { alEscape, cerrar } from './ayudantes-cierre.js';
import { alApretar, alPulsar, elegir, reasignar, traspasar } from './ayudantes-ventanas.js';

export const crearVentanas = (raiz, { asistentes, laIssue, laMesa, entradasDeSeguimiento, avisar }) => {
  const parada = new AbortController();
  const v = { raiz, asistentes, laIssue, laMesa, entradasDeSeguimiento, avisar, apretoDentro: false };
  v.alCerrar = () => cerrar(v);
  v.alEscape = () => alEscape(v);
  raiz.addEventListener('mousedown', (e) => alApretar(v, e), { signal: parada.signal });
  raiz.addEventListener('click', (e) => alPulsar(v, e), { signal: parada.signal });
  return {
    elegir: (clave) => elegir(v, clave),
    traspasar: (id) => traspasar(v, id),
    reasignar: (id) => reasignar(v, id),
    cerrar: v.alCerrar,
    soltar: () => parada.abort(),
  };
};
