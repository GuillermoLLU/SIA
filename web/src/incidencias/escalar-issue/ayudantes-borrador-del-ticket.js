import { fadeOut, runPhases } from '../../ui/wizard.js';
import { contextoDe, valoresDe } from './ayudantes-formulario.js';
import { pintarPie } from './ayudantes-pie.js';
import { fasesDelBorradorHtml, ticketHtml } from './ayudantes-vista-ticket.js';

export const seguirElTemporizador = (e) => (temporizador) => {
  e.temporizador = temporizador;
};

export const fundir = (e, elemento) => fadeOut(elemento, seguirElTemporizador(e));

export const fases = (e, f, cargador, titulo, html) => runPhases(cargador, titulo, html, { alive: () => f.isConnected, track: seguirElTemporizador(e) });

export const mostrarTicket = (e, f, visible) => {
  f.toggleAttribute('data-viewing', visible);
  f.querySelector('[data-esc-cap]').hidden = !visible;
  const caja = f.querySelector('[data-esc-ticket]');
  caja.hidden = !visible;
  if (visible) caja.innerHTML = ticketHtml(valoresDe(f), { ...contextoDe(e), comprobado: e.comprobado, ficheros: e.ficheros });
  pintarPie(f);
  if (visible) f.querySelector('[data-confirm-send]').focus({ preventScroll: true });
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
  mostrarTicket(e, f, true);
};
