import { onEscape } from '../../ui/dialog.js';
import { detalleHtml } from './ayudantes-vista-ticket.js';
import { DETALLE_MS } from './constantes.js';

export const inertes = (f, caja, inerte) => [...f.children].forEach((hijo) => { hijo.inert = inerte && hijo !== caja; });

export const cerrarDetalle = (e, f) => {
  const caja = f.querySelector('[data-esc-detail]');
  if (caja.hidden || caja.classList.contains('leaving')) return;
  e.alEscapeDelDetalle();
  e.alEscapeDelDetalle = null;
  inertes(f, caja, false);
  f.classList.remove('detailing');
  caja.classList.add('leaving');
  e.temporizadorDelDetalle = setTimeout(() => {
    caja.hidden = true;
    caja.classList.remove('leaving');
    caja.innerHTML = '';
  }, DETALLE_MS);
  f.querySelector(`[data-ticket-detail="${CSS.escape(caja.dataset.ticket)}"]`).focus({ preventScroll: true });
};

export const abrirDetalle = (e, f, ticket) => {
  const abierto = e.encontrados.find((uno) => uno.ticket === ticket);
  clearTimeout(e.temporizadorDelDetalle);
  const caja = f.querySelector('[data-esc-detail]');
  caja.classList.remove('leaving');
  caja.innerHTML = detalleHtml(abierto, e.destinos);
  caja.dataset.ticket = ticket;
  caja.setAttribute('aria-label', `Detalle de ${ticket}`);
  caja.hidden = false;
  caja.scrollTop = 0;
  f.classList.add('detailing');
  inertes(f, caja, true);
  caja.querySelector('[data-detail-back]').focus({ preventScroll: true });
  e.alEscapeDelDetalle?.();
  e.alEscapeDelDetalle = onEscape(() => cerrarDetalle(e, f));
};
