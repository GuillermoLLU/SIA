import './ver-seguimiento.css';
import { abrir, ajustar, alClicar, alEnsenar, alPulsar, entrada, mostrar, pestana, ponerseAlDia, repintar } from './ayudantes-conversacion.js';

export const crearSeguimiento = (raiz, { api, yo }) => {
  const s = { raiz, api, yo, issue: null, entradas: [], abiertas: new Set(), vigilada: null };
  s.medidor = new raiz.ownerDocument.defaultView.ResizeObserver(() => ajustar(s));
  raiz.addEventListener('click', (evento) => alClicar(s, evento));
  raiz.addEventListener('keydown', (evento) => alPulsar(s, evento));
  return {
    mostrar: (issue, timeline) => mostrar(s, issue, timeline),
    pestana: () => pestana(s),
    ponerseAlDia: () => ponerseAlDia(s),
    alEnsenar: () => alEnsenar(s),
    entrada: (clave) => entrada(s, clave),
    abrir: (clave) => abrir(s, clave),
    repintar: () => repintar(s),
    entradas: () => s.entradas,
  };
};
