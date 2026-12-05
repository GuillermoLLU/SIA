import { netWarningHtml, shake } from '../../ui/net-warning-view.js';
import { COMPROBANDO } from './constantes.js';

export const quitarElAvisoDeRed = (raiz) => {
  raiz.querySelector('.mt-net')?.remove();
  raiz.classList.remove('mt-updating');
  for (const hijo of raiz.children) hijo.inert = false;
};

const reintentarDesde = (boton, reintentar) => {
  boton.disabled = true;
  boton.textContent = COMPROBANDO;
  reintentar();
};

const alPulsarElAviso = (evento, reintentar) => {
  const boton = evento.target.closest('[data-net-retry]');
  if (boton) reintentarDesde(boton, reintentar);
};

const alApretarElAviso = (evento, raiz) => {
  if (evento.target === evento.currentTarget) quitarElAvisoDeRed(raiz);
};

const ponerLaCaja = (raiz, reintentar) => {
  const caja = document.createElement('div');
  caja.className = 'mt-loading mt-net';
  caja.dataset.marca = 'aviso-de-red-de-la-actualizacion';
  caja.innerHTML = '<div class="mt-load-card net-warn" role="alert"></div>';
  caja.addEventListener('mousedown', (evento) => alApretarElAviso(evento, raiz));
  caja.addEventListener('click', (evento) => alPulsarElAviso(evento, reintentar));
  for (const hijo of raiz.children) hijo.inert = true;
  raiz.classList.add('mt-updating');
  raiz.append(caja);
  return caja;
};

const pintarElAviso = (tarjeta, respuesta) => {
  tarjeta.innerHTML = netWarningHtml(respuesta);
  tarjeta.querySelector('[data-net-retry]').focus({ preventScroll: true });
};

export const avisarDeLaRed = (raiz, respuesta, reintentar) => {
  const previa = raiz.querySelector('.mt-net');
  if (!previa) return pintarElAviso(ponerLaCaja(raiz, reintentar).firstElementChild, respuesta);
  pintarElAviso(previa.firstElementChild, respuesta);
  shake(previa.firstElementChild);
};
