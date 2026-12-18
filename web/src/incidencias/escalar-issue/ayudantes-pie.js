import { BACK_ARROW, NEXT_ARROW, lockSteps } from '../../ui/wizard.js';
import { anteriorDe, flujoDe, siguienteDe, tituloDe } from './ayudantes-reglas.js';
import { FEED, ULTIMO } from './constantes.js';

export const esUnir = (f) => f.elements.mode.value === 'link';

const alcanzado = (f) => Number(f.dataset.reached ?? 1);

export const yaAlcanzado = (f, k) => {
  const flujo = flujoDe(f.elements.mode.value);
  return flujo.indexOf(k) <= flujo.indexOf(alcanzado(f));
};

const marcasDelFlujo = (f) => {
  const flujo = flujoDe(f.elements.mode.value);
  f.querySelectorAll('[data-step-mark]').forEach((marca) => {
    const k = Number(marca.dataset.stepMark);
    marca.hidden = !flujo.includes(k);
    marca.classList.toggle('last', k === flujo.at(-1));
  });
  lockSteps(f, (k) => yaAlcanzado(f, k));
};

const textoDeSiguiente = (f, n, destino) => {
  if (n > 1) return `${tituloDe(destino)}${NEXT_ARROW}`;
  return esUnir(f) ? 'Unir al ticket' : 'Nuevo escalado';
};

const botonesDelPie = (f, n) => {
  const modo = f.elements.mode.value;
  const siguiente = f.querySelector('[data-step-next]');
  const enviar = f.querySelector('[data-confirm-send]');
  const destino = siguienteDe(modo, n);
  f.querySelector('[data-marca="abrir-escalado-por-fuera"]').hidden = n !== 1;
  siguiente.hidden = !destino;
  if (destino) siguiente.innerHTML = textoDeSiguiente(f, n, destino);
  enviar.hidden = !((n === ULTIMO && 'viewing' in f.dataset) || n === FEED);
  enviar.textContent = n === FEED ? tituloDe(FEED) : 'Crear escalado';
  if (n > 1) f.querySelector('[data-step-back]').innerHTML = `${BACK_ARROW}${tituloDe(anteriorDe(modo, n))}`;
};

export const pintarPie = (f) => {
  const n = Number(f.dataset.step);
  marcasDelFlujo(f);
  f.querySelector('.rv-steps').hidden = n === 1 || esUnir(f) || 'viewing' in f.dataset || 'preparing' in f.dataset;
  botonesDelPie(f, n);
};
