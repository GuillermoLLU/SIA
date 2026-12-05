import { crearTarjeta } from '../compartido/tarjeta.js';
import { ABRIENDO, CANCELANDO, CANCELAR, FASES, HECHO } from './constantes.js';
import { avanceDe, tarjetaHtml } from './ayudantes-avance.js';

const alPulsarCancelar = (evento, alCancelar) => {
  const boton = evento.target.closest('[data-cancel]');
  if (!boton) return;
  boton.disabled = true;
  boton.textContent = CANCELANDO;
  alCancelar(boton);
};

const pintarLaPrimeraVez = (el, vista) => {
  el.innerHTML = tarjetaHtml(vista);
  el.querySelector('.mt-load-card').insertAdjacentHTML('beforeend', `<button class="mt-btn mt-load-cancel" data-cancel data-marca="cancelar-la-actualizacion">${CANCELAR}</button>`);
};

const ponerAlDia = (el, vista) => {
  el.querySelector('[role=progressbar]').setAttribute('aria-valuenow', vista.percent);
  el.querySelector('.mt-load-figure b').textContent = `${vista.percent}`;
  el.querySelector('.mt-load-bar i').style.width = `${vista.percent}%`;
  el.querySelector('.mt-load-now b').textContent = FASES[vista.phase].label;
  el.querySelector('.mt-load-now span').textContent = vista.left;
  el.querySelector('.mt-load-detail').textContent = vista.detail;
  el.querySelector('[data-cancel]').hidden = FASES[vista.phase].id === 'compute';
  el.querySelectorAll('.mt-load-steps li').forEach((li, i) => { li.className = i < vista.phase ? 'mt-done' : i === vista.phase ? 'mt-now' : ''; });
};

const pintar = (el, vista) => {
  if (!el.firstElementChild) pintarLaPrimeraVez(el, vista);
  ponerAlDia(el, vista);
};

export const crearLaTarjeta = (alCancelar) => {
  const tarjeta = crearTarjeta({ marca: 'capa-de-la-actualizacion', avanceDe, pintar });
  tarjeta.el.addEventListener('click', (evento) => alPulsarCancelar(evento, alCancelar));
  return { ...tarjeta, finish: () => pintar(tarjeta.el, { phase: FASES.length - 1, percent: 100, detail: ABRIENDO, left: HECHO }) };
};
