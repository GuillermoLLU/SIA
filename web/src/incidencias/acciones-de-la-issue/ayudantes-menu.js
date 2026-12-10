import { onEscape } from '../../ui/dialog.js';
import { MAS, MAS_ABIERTO, MENU } from './constantes.js';

const cerrar = (c) => {
  const boton = c.raiz.querySelector(MAS_ABIERTO);
  if (boton) {
    boton.setAttribute('aria-expanded', 'false');
    boton.nextElementSibling.hidden = true;
  }
  c.dejarDeEscuchar?.();
  c.dejarDeEscuchar = null;
};

const abrir = (c, boton) => {
  boton.setAttribute('aria-expanded', 'true');
  boton.nextElementSibling.hidden = false;
  c.dejarDeEscuchar = onEscape(() => cerrar(c));
};

const alternar = (c, boton) => {
  const abierto = boton.getAttribute('aria-expanded') === 'true';
  cerrar(c);
  if (!abierto) abrir(c, boton);
};

export const alPulsarMas = (c, evento) => {
  const boton = evento.target.closest(MAS);
  if (boton && evento.detail < 2) alternar(c, boton);
};

export const alApretar = (c, evento) => {
  c.apretoDentro = Boolean(evento.target.closest(MENU));
};

export const alPulsarFuera = (c, evento) => {
  if (evento.target.closest(MAS)) return;
  if (evento.target.closest(MENU) || !c.apretoDentro) cerrar(c);
};
