import './ver-seguimiento.css';
import { abrir, ajustar, alClicar, alEnsenar, alPulsar, entrada, mostrar, ponerseAlDia, repintar } from './ayudantes-conversacion.js';

export const crearSeguimiento = (raiz, { api, yo }) => {
  const s = { raiz, api, yo, issue: null, entradas: [], abiertas: new Set(), vigilada: null };
  s.medidor = new raiz.ownerDocument.defaultView.ResizeObserver(() => ajustar(s));
  const escuchas = [['click', (evento) => alClicar(s, evento)], ['keydown', (evento) => alPulsar(s, evento)]];
  for (const [tipo, escucha] of escuchas) raiz.addEventListener(tipo, escucha);
  return {
    mostrar: (issue, timeline) => mostrar(s, issue, timeline),
    ponerseAlDia: () => ponerseAlDia(s),
    alEnsenar: () => alEnsenar(s),
    entrada: (clave) => entrada(s, clave),
    abrir: (clave) => abrir(s, clave),
    repintar: () => repintar(s),
    entradas: () => s.entradas,
    soltar: () => {
      s.medidor.disconnect();
      for (const [tipo, escucha] of escuchas) raiz.removeEventListener(tipo, escucha);
    },
  };
};
