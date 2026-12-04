import { onEscape } from '../../ui/dialog.js';
import { camposDe, esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { avisoDeDivision, faltaParaDividir } from './ayudantes-reglas.js';
import { formularioHtml } from './ayudantes-vista.js';
import { FORMULARIO } from './constantes.js';

export const abrir = (d, issue, alCerrar) => {
  Object.assign(d, { id: issue.id, alCerrar });
  d.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-dividir">${formularioHtml(issue)}</div>`);
  const descripcion = d.raiz.querySelector('#sp-keep-desc');
  descripcion.focus({ preventScroll: true });
  descripcion.setSelectionRange(0, 0);
  d.alEscape = onEscape(alCerrar);
};

export const cerrar = (d) => {
  d.alEscape?.();
  Object.assign(d, { id: null, alCerrar: null, alEscape: null });
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};

export const alEnviar = (d, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const falta = faltaParaDividir(camposDe(f));
  if (falta) return mostrarError(f, `Falta: ${falta}.`);
  const id = d.id;
  d.alCerrar();
  d.avisar(avisoDeDivision(id));
};
