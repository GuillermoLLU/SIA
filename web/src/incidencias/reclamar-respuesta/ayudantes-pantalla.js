import { onEscape } from '../../ui/dialog.js';
import { anotarEnElBridge } from './ayudantes-bridge.js';
import { avisoDeReclamacion, notaDeReclamacion } from './ayudantes-reglas.js';
import { formularioHtml } from './ayudantes-vista.js';
import { FALTA_LO_RECLAMADO, FORMULARIO, NO_SE_RECLAMO } from './constantes.js';

export const abrir = (r, issue, alCerrar) => {
  Object.assign(r, { issue, alCerrar });
  r.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-la-reclamacion">${formularioHtml(issue.id)}</div>`);
  r.raiz.querySelector('#iss-f-message').focus();
  r.alEscape = onEscape(alCerrar);
};

export const cerrar = (r) => {
  r.alEscape?.();
  Object.assign(r, { issue: null, alCerrar: null, alEscape: null });
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) f.querySelector('.iss-act-err').hidden = true;
};

const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto;
  error.hidden = false;
};

const fallido = (r, f, boton, error) => {
  if (!f.isConnected) return r.avisar(`${NO_SE_RECLAMO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const reclamar = async (r, f, mensaje) => {
  const { issue, alCerrar } = r;
  const boton = f.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    await anotarEnElBridge(r.api, issue.id, notaDeReclamacion(issue, mensaje));
  } catch (error) {
    return fallido(r, f, boton, error);
  }
  if (f.isConnected) alCerrar();
  await r.alAnotar();
  return r.avisar(avisoDeReclamacion(issue));
};

export const alEnviar = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const mensaje = f.elements.message.value.trim();
  if (!mensaje) return mostrarError(f, FALTA_LO_RECLAMADO);
  return reclamar(r, f, mensaje);
};
