import './ver-el-traspaso.css';
import { alEntrar, alPerderElFoco, alSalir, esconder } from './ayudantes-caja.js';

export const crearCajaDeTraspaso = (raiz) => {
  const parada = new AbortController();
  const t = { abierta: null };
  raiz.addEventListener('mouseover', (e) => alEntrar(t, e), { signal: parada.signal });
  raiz.addEventListener('mouseout', (e) => alSalir(t, e), { signal: parada.signal });
  raiz.addEventListener('focusin', (e) => alEntrar(t, e), { signal: parada.signal });
  raiz.addEventListener('focusout', (e) => alPerderElFoco(t, e), { signal: parada.signal });
  raiz.addEventListener('scroll', () => esconder(t), { capture: true, signal: parada.signal });
  return { esconder: () => esconder(t), soltar: () => parada.abort() };
};
