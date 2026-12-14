import { onEscape } from '../../ui/dialog.js';
import { closePickers, openPicker } from '../../ui/picker.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { avisoDelCambio, loQueFalta } from './ayudantes-reglas.js';
import { ventanaHtml } from './ayudantes-vista.js';
import { FORMULARIO } from './constantes.js';

export const abrir = (c, issue, alCerrar) => {
  Object.assign(c, { issue, alCerrar });
  c.raiz.insertAdjacentHTML('beforeend', ventanaHtml(issue));
  c.alEscape = onEscape(() => (openPicker(c.raiz) ? closePickers(c.raiz) : alCerrar()));
};

export const cerrar = (c) => {
  c.alEscape?.();
  Object.assign(c, { issue: null, alCerrar: null, alEscape: null });
};

export const alEscribir = (c, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  const falta = loQueFalta(camposDe(f), c.issue.priority);
  f.querySelector('[data-marca="falta-para-guardar-la-criticidad"]').textContent = falta;
  f.querySelector('[type=submit]').disabled = Boolean(falta);
};

export const alEnviar = (c, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const { issue, alCerrar } = c;
  const { priority } = camposDe(f);
  alCerrar();
  c.avisar(avisoDelCambio(issue.id, priority));
};
