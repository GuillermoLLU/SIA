import { dondeVa } from './ayudantes-reglas.js';
import { A_LA_VISTA, CAJA, ICONO } from './constantes.js';

export const esconder = (t) => {
  if (!t.abierta) return;
  t.abierta.caja.classList.remove(A_LA_VISTA);
  t.abierta.icono.append(t.abierta.caja);
  t.abierta = null;
};

export const ensenar = (t, icono) => {
  if (t.abierta?.icono === icono) return;
  esconder(t);
  const caja = icono.querySelector(CAJA);
  document.body.append(caja);
  caja.classList.add(A_LA_VISTA);
  const { top, left } = dondeVa(icono.getBoundingClientRect(), caja.getBoundingClientRect(), { width: document.documentElement.clientWidth });
  caja.style.top = `${top}px`;
  caja.style.left = `${left}px`;
  t.abierta = { icono, caja };
};

export const alEntrar = (t, e) => {
  const icono = e.target.closest(ICONO);
  if (icono) ensenar(t, icono);
};

export const alSalir = (t, e) => {
  if (t.abierta && e.target.closest(ICONO) === t.abierta.icono && !t.abierta.icono.contains(e.relatedTarget)) esconder(t);
};

export const alPerderElFoco = (t, e) => {
  if (t.abierta && e.target === t.abierta.icono) esconder(t);
};
