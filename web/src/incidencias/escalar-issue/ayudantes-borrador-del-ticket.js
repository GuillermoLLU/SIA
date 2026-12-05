import { fadeOut, runPhases } from '../../ui/wizard.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { contextoDe } from './ayudantes-formulario.js';
import { pintarPie } from './ayudantes-pie.js';
import { fasesDelBorradorHtml, ticketHtml } from './ayudantes-vista-ticket.js';

export const seguirElTemporizador = (e) => (temporizador) => {
  e.temporizador = temporizador;
};

export const fundir = (e, elemento) => fadeOut(elemento, seguirElTemporizador(e));

export const fases = (e, f, cargador, titulo, html) => runPhases(cargador, titulo, html, { alive: () => f.isConnected, track: seguirElTemporizador(e) });

const mostrarTicket = (e, f) => {
  f.dataset.viewing = '';
  f.querySelector('[data-esc-cap]').hidden = false;
  const caja = f.querySelector('[data-esc-ticket]');
  caja.hidden = false;
  caja.innerHTML = ticketHtml(camposDe(f), { ...contextoDe(e), comprobado: e.comprobado, ficheros: e.ficheros });
  pintarPie(f);
  f.querySelector('[data-confirm-send]').focus({ preventScroll: true });
};

export const esconderTicket = (f) => {
  delete f.dataset.viewing;
  f.querySelector('[data-esc-cap]').hidden = true;
  f.querySelector('[data-esc-ticket]').hidden = true;
  pintarPie(f);
};

export const prepararBorrador = async (e, f) => {
  f.dataset.preparing = '';
  pintarPie(f);
  const atras = f.querySelector('[data-step-back]');
  const cargador = f.querySelector('[data-loader]');
  atras.hidden = true;
  cargador.hidden = false;
  await fases(e, f, cargador, 'Redactando el escalado', fasesDelBorradorHtml(e.ficheros.length > 0));
  await fundir(e, cargador);
  delete f.dataset.preparing;
  atras.hidden = false;
  mostrarTicket(e, f);
};
