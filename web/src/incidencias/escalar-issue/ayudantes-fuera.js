import { onEscape } from '../../ui/dialog.js';
import { inertes } from './ayudantes-detalle.js';
import { avisoPorFuera, faltaPorFuera } from './ayudantes-reglas-fuera.js';
import { porFueraHtml } from './ayudantes-vista-fuera.js';

const panelDe = (f) => f.querySelector('[data-esc-fuera]');

const valorDe = (panel, campo) => panel.querySelector(`[data-marca="${campo}-del-escalado-por-fuera"]`).value;

export const abrirPorFuera = (e, f) => {
  const panel = panelDe(f);
  panel.innerHTML = porFueraHtml(e.issue.id);
  panel.hidden = false;
  f.classList.add('detailing');
  inertes(f, panel, true);
  panel.querySelector('[data-marca="plataforma-del-escalado-por-fuera"]').focus({ preventScroll: true });
  e.alEscapeDePorFuera = onEscape(() => cerrarPorFuera(e, f));
};

export const cerrarPorFuera = (e, f) => {
  const panel = panelDe(f);
  e.alEscapeDePorFuera();
  e.alEscapeDePorFuera = null;
  inertes(f, panel, false);
  f.classList.remove('detailing');
  panel.hidden = true;
  panel.innerHTML = '';
  f.querySelector('[data-marca="abrir-escalado-por-fuera"]').focus({ preventScroll: true });
};

export const registrarPorFuera = (e, f) => {
  const panel = panelDe(f);
  const falta = faltaPorFuera({ plataforma: valorDe(panel, 'plataforma'), enlace: valorDe(panel, 'enlace'), nota: valorDe(panel, 'nota') });
  const error = panel.querySelector('[data-marca="error-del-escalado-por-fuera"]');
  error.textContent = falta;
  error.hidden = !falta;
  if (falta) return;
  const { id } = e.issue;
  e.alCerrar();
  e.avisar(avisoPorFuera(id));
};

export const alEscribirPorFuera = (evento) => {
  const panel = evento.target.closest('[data-esc-fuera]');
  if (panel) panel.querySelector('[data-marca="error-del-escalado-por-fuera"]').hidden = true;
};

export const alPulsarIntroPorFuera = (e, evento) => {
  if (evento.key !== 'Enter' || !evento.target.matches('[data-esc-fuera] input')) return;
  evento.preventDefault();
  registrarPorFuera(e, evento.target.closest('form'));
};
