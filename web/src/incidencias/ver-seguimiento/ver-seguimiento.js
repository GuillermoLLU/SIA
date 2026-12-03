import './ver-seguimiento.css';
import { abrir, ajustar, alClicar, alEnsenar, alPulsar, entrada, mostrar, pestana, ponerseAlDia, repintar } from './ayudantes-conversacion.js';

export const crearSeguimiento = (raiz, { api, yo }) => {
  const s = { raiz, api, yo, issue: null, entradas: [], abiertas: new Set(), vigilada: null };
  const parada = new AbortController();
  s.medidor = new raiz.ownerDocument.defaultView.ResizeObserver(() => ajustar(s));
  parada.signal.addEventListener('abort', () => s.medidor.disconnect());
  raiz.addEventListener('click', (evento) => alClicar(s, evento), { signal: parada.signal });
  raiz.addEventListener('keydown', (evento) => alPulsar(s, evento), { signal: parada.signal });
  return {
    mostrar: (issue, timeline) => mostrar(s, issue, timeline),
    pestana: () => pestana(s),
    ponerseAlDia: () => ponerseAlDia(s),
    alEnsenar: () => alEnsenar(s),
    entrada: (clave) => entrada(s, clave),
    abrir: (clave) => abrir(s, clave),
    repintar: () => repintar(s),
    entradas: () => s.entradas,
    soltar: () => parada.abort(),
  };
};
