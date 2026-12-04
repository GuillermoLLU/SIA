import { esc } from '../../ui/html.js';
import { flashEmpty, slideStep } from '../../ui/wizard.js';
import { guardarYa } from './ayudantes-borrador.js';
import { esconderTicket, prepararBorrador } from './ayudantes-borrador-del-ticket.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { contextoDe, editorDe, mostrarError } from './ayudantes-formulario.js';
import { pintarPie, yaAlcanzado } from './ayudantes-pie.js';
import { anteriorDe, avisoDelPaso, faltaEnElPaso, flujoDe, siguienteDe } from './ayudantes-reglas.js';
import { aQuien, enlazado } from './ayudantes-tickets.js';
import { FEED, LISTAS, ULTIMO } from './constantes.js';

export const elegido = (f) => enlazado(camposDe(f));

const marcarPasos = (f, n) => {
  const flujo = flujoDe(f.elements.mode.value);
  f.querySelectorAll('[data-step-mark]').forEach((marca) => {
    const k = Number(marca.dataset.stepMark);
    marca.classList.toggle('done', flujo.includes(k) && flujo.indexOf(k) < flujo.indexOf(n));
    if (k === n) marca.setAttribute('aria-current', 'step');
    else marca.removeAttribute('aria-current');
  });
};

const ponerEnElPaso = (f, n) => {
  f.dataset.step = n;
  f.elements.step.value = n;
  if (!yaAlcanzado(f, n)) f.dataset.reached = n;
  mostrarError(f, null);
  f.querySelectorAll('[data-rstep]').forEach((seccion) => { seccion.hidden = Number(seccion.dataset.rstep) !== n; });
};

const prepararElPaso = (e, f, n) => {
  if (n === 1 && elegido(f)) f.elements.mode.value = 'link';
  if (n === FEED) f.querySelector('[data-esc-feed-ticket]').textContent = aQuien(camposDe(f), e.destinos);
  f.querySelector('[data-step-back]').hidden = n === 1;
};

const enfocarElPaso = (f, n) => f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, textarea, input:checked, input:not([type=hidden]):not([type=file]))`)?.focus({ preventScroll: true });

export const irAlPaso = (e, f, n) => {
  const antes = Number(f.dataset.step);
  if ('viewing' in f.dataset) esconderTicket(f);
  ponerEnElPaso(f, n);
  slideStep(f, antes, n);
  marcarPasos(f, n);
  prepararElPaso(e, f, n);
  pintarPie(f);
  if (n === ULTIMO) prepararBorrador(e, f);
  f.querySelector('.rv-body').scrollTop = 0;
  if (n !== ULTIMO) enfocarElPaso(f, n);
  f.querySelector('.rv-body').scrollLeft = 0;
};

const moverA = (e, f, n) => {
  irAlPaso(e, f, n);
  guardarYa(e, f);
};

const senalar = (f, { field, text }) => {
  if (LISTAS[field]) return flashEmpty(f.querySelector(LISTAS[field]), f.querySelector('.rv-body'), text);
  const campo = field === 'reason' ? editorDe(f) : f.elements[field];
  return flashEmpty(campo, campo.closest('.iss-field, .iss-esc-open, .iss-esc-find'), text);
};

export const completo = (e, f, n) => {
  const falta = faltaEnElPaso(n, camposDe(f), contextoDe(e));
  if (falta) senalar(f, falta);
  return !falta;
};

const confirmado = async (e, f, n) => {
  const aviso = avisoDelPaso(n, camposDe(f), contextoDe(e));
  if (!aviso) return true;
  return await e.dialogos.open({ title: aviso.title, centered: true, okLabel: aviso.ok, bodyHTML: `<p class="iss-dlg-p">${esc(aviso.text)}</p>` }) && f.isConnected;
};

export const siguiente = async (e, f) => {
  const n = Number(f.dataset.step);
  const destino = siguienteDe(f.elements.mode.value, n);
  if (destino && completo(e, f, n) && await confirmado(e, f, n)) moverA(e, f, destino);
};

export const saltarA = (e, f, destino) => {
  const actual = Number(f.dataset.step);
  const flujo = flujoDe(f.elements.mode.value);
  if (destino === actual || !yaAlcanzado(f, destino)) return;
  if (flujo.indexOf(destino) < flujo.indexOf(actual)) return moverA(e, f, destino);
  const valores = camposDe(f);
  const pendiente = flujo.slice(flujo.indexOf(actual), flujo.indexOf(destino)).map((k) => [k, faltaEnElPaso(k, valores, contextoDe(e))]).find(([, falta]) => falta);
  if (!pendiente) return moverA(e, f, destino);
  if (pendiente[0] !== actual) moverA(e, f, pendiente[0]);
  return senalar(f, pendiente[1]);
};

export const atras = (e, f) => moverA(e, f, anteriorDe(f.elements.mode.value, Number(f.dataset.step)));

export const cambiarModo = (f, modo) => {
  if (f.elements.mode.value !== modo) f.dataset.reached = 1;
  f.elements.mode.value = modo;
  pintarPie(f);
};
