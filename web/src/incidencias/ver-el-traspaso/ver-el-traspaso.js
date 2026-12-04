import './ver-el-traspaso.css';
import { alEntrar, alPerderElFoco, alSalir, esconder } from './ayudantes-caja.js';

export const crearCajaDeTraspaso = (raiz) => {
  const t = { abierta: null };
  raiz.addEventListener('mouseover', (e) => alEntrar(t, e));
  raiz.addEventListener('mouseout', (e) => alSalir(t, e));
  raiz.addEventListener('focusin', (e) => alEntrar(t, e));
  raiz.addEventListener('focusout', (e) => alPerderElFoco(t, e));
  raiz.addEventListener('scroll', () => esconder(t), { capture: true });
  return { esconder: () => esconder(t) };
};
