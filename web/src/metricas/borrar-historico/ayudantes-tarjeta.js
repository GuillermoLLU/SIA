import { crearTarjeta } from '../compartido/tarjeta.js';
import { avanceDe, tarjetaHtml } from './ayudantes-avance.js';

const ponerAlDia = (el, vista) => {
  el.querySelector('[role=progressbar]').setAttribute('aria-valuenow', vista.percent);
  el.querySelector('.mt-load-figure b').textContent = `${vista.percent}`;
  el.querySelector('.mt-load-bar i').style.width = `${vista.percent}%`;
  el.querySelector('.mt-load-now span').textContent = vista.left;
};

const pintar = (el, vista) => {
  if (!el.firstElementChild) el.innerHTML = tarjetaHtml(vista);
  ponerAlDia(el, vista);
};

export const crearLaTarjeta = () => crearTarjeta({ marca: 'capa-del-borrado', avanceDe, pintar });
