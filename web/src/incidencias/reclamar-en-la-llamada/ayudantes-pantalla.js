import { onEscape } from '../../ui/dialog.js';
import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { pressStartedIn } from '../../ui/dom.js';
import { avisoDeLaReclamacion, loQueFalta } from './ayudantes-reglas.js';
import { ventanaHtml } from './ayudantes-vista.js';

const cerrar = (r) => {
  r.alEscape();
  r.ventana.remove();
  Object.assign(r, { ventana: null, issue: null, alEscape: null });
};

const decirLoQueFalta = (ventana) => {
  const falta = loQueFalta(ventana.querySelector('textarea').value);
  ventana.querySelector('[data-marca="falta-para-reclamar"]').textContent = falta;
  ventana.querySelector('[type=submit]').disabled = Boolean(falta);
};

const enviar = (r, evento) => {
  evento.preventDefault();
  const { issue } = r;
  cerrar(r);
  r.avisar(avisoDeLaReclamacion(issue));
};

const alClicar = (r, evento, empezoDentro) => {
  if (esUnClicDeMas(evento)) return;
  const enElFondo = evento.target === evento.currentTarget && !empezoDentro();
  if (enElFondo || evento.target.closest('[data-marca="cancelar-la-reclamacion"]')) cerrar(r);
};

export const abrir = (r, issue) => {
  const cuerpo = r.raiz.ownerDocument.body;
  cuerpo.insertAdjacentHTML('beforeend', ventanaHtml(issue));
  const ventana = cuerpo.lastElementChild;
  Object.assign(r, { ventana, issue });
  const empezoDentro = pressStartedIn(ventana, (t) => Boolean(t.closest('form')));
  ventana.addEventListener('click', (evento) => alClicar(r, evento, empezoDentro));
  ventana.addEventListener('input', () => decirLoQueFalta(ventana));
  ventana.addEventListener('submit', (evento) => enviar(r, evento));
  ventana.querySelector('textarea').focus();
  r.alEscape = onEscape(() => cerrar(r));
};
