import { BACK_ARROW, NEXT_ARROW, lockSteps, slideStep } from '../../ui/wizard.js';
import { guardarYa } from './ayudantes-borrador.js';
import { senalarLoQueFalta } from './ayudantes-falta.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { mostrarError } from './ayudantes-formulario.js';
import { cancelarGenerado, mostrarGenerar } from './ayudantes-informe.js';
import { dejaElInforme, esBreve, faltaEnElPaso } from './ayudantes-reglas.js';
import { PASOS, ULTIMO } from './constantes.js';

const alcanzado = (f) => Number(f.dataset.reached ?? 1);

export const bloquearMarcas = (f) => lockSteps(f, (n) => n <= alcanzado(f));

export const enfocarEn = (f, n) => f.querySelector(`[data-rstep="${n}"] .rv-ed`).focus({ preventScroll: true });

const ponerEnElPaso = (f, n) => {
  f.dataset.step = n;
  f.dataset.reached = Math.max(n, alcanzado(f));
  bloquearMarcas(f);
  f.querySelector('.rv-steps').hidden = false;
  f.querySelector('[data-gen-cap]').classList.remove('rv-cap-final');
  f.elements.step.value = n;
  mostrarError(f, null);
  f.querySelectorAll('[data-rstep]').forEach((seccion) => { seccion.hidden = Number(seccion.dataset.rstep) !== n; });
};

const marcaDelPaso = (marca, n) => {
  const k = Number(marca.dataset.stepMark);
  marca.classList.toggle('done', k < n);
  if (k === n) marca.setAttribute('aria-current', 'step');
  else marca.removeAttribute('aria-current');
};

const marcarPasos = (f, n) => {
  f.querySelectorAll('[data-step-mark]').forEach((marca) => marcaDelPaso(marca, n));
  f.querySelectorAll('.rv-steps-link').forEach((linea) => linea.classList.toggle('done', linea.previousElementSibling.querySelector('[data-step-mark]:last-child.done') !== null));
};

const botonesDelPaso = (f, n) => {
  const atras = f.querySelector('[data-step-back]');
  const siguiente = f.querySelector('[data-step-next]');
  atras.hidden = n === 1;
  if (n > 1) atras.innerHTML = `${BACK_ARROW}${PASOS[n - 2].title}`;
  siguiente.hidden = n === ULTIMO;
  if (n < ULTIMO) siguiente.innerHTML = `${PASOS[n].title}${NEXT_ARROW}`;
  f.querySelector('[data-confirm-send]').hidden = true;
  f.querySelector('[data-generate]').hidden = true;
};

const enfocarElPaso = (r, f, n) => {
  if (n === ULTIMO) mostrarGenerar(r, f);
  else enfocarEn(f, n);
};

export const irAlPaso = (r, f, n) => {
  const antes = Number(f.dataset.step);
  if (dejaElInforme(antes, n)) cancelarGenerado(r, f);
  ponerEnElPaso(f, n);
  slideStep(f, antes, n);
  marcarPasos(f, n);
  botonesDelPaso(f, n);
  f.querySelector('.rv-body').scrollTop = 0;
  enfocarElPaso(r, f, n);
  f.querySelector('.rv-body').scrollLeft = 0;
};

export const moverA = (r, f, n) => {
  irAlPaso(r, f, n);
  guardarYa(r, f);
};

const aunAsi = (r, n) => r.dialogos.open({ title: PASOS[n - 1].brief, centered: true, okLabel: 'Continuar', bodyHTML: `<p class="iss-dlg-p">¿Seguro que quieres continuar? ${PASOS[n - 1].noun} es muy breve y puede no tener la calidad esperada.</p>` });

const llegarA = async (r, f, n) => {
  if (n === ULTIMO) await r.guardando;
  if (f.isConnected) moverA(r, f, n);
};

export const siguiente = async (r, f) => {
  const n = Number(f.dataset.step);
  const valores = camposDe(f);
  if (faltaEnElPaso(n, valores)) return senalarLoQueFalta(f, n);
  if (esBreve(n, valores) && !await aunAsi(r, n)) return;
  return llegarA(r, f, n + 1);
};

const primeroQueFalta = (actual, destino, valores) => PASOS.slice(actual - 1, destino - 1).map(({ n }) => n).find((n) => faltaEnElPaso(n, valores));

export const saltarA = (r, f, destino) => {
  const actual = Number(f.dataset.step);
  if (destino === actual || destino > alcanzado(f)) return;
  if (destino < actual) return moverA(r, f, destino);
  const falta = primeroQueFalta(actual, destino, camposDe(f));
  if (falta === undefined) return llegarA(r, f, destino);
  if (falta !== actual) moverA(r, f, falta);
  return siguiente(r, f);
};
