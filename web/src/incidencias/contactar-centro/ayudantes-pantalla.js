import { onEscape } from '../../ui/dialog.js';
import { anotarEnElBridge } from './ayudantes-bridge.js';
import { formularioHtml } from './ayudantes-vista.js';
import { AVISO, FALTA_EL_MENSAJE, FORMULARIO, NO_SE_ENVIO } from './constantes.js';

export const abrir = (c, id, alCerrar) => {
  Object.assign(c, { id, alCerrar });
  c.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-del-contacto">${formularioHtml(id)}</div>`);
  c.raiz.querySelector('#iss-f-message').focus();
  c.alEscape = onEscape(alCerrar);
};

export const cerrar = (c) => {
  c.alEscape?.();
  Object.assign(c, { id: null, alCerrar: null, alEscape: null });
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

const fallido = (c, f, boton, error) => {
  if (!f.isConnected) return c.avisar(`${NO_SE_ENVIO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const enviar = async (c, f, mensaje) => {
  const { id, alCerrar } = c;
  const boton = f.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    await anotarEnElBridge(c.api, id, { body: mensaje, visibility: 'public' });
  } catch (error) {
    return fallido(c, f, boton, error);
  }
  if (f.isConnected) alCerrar();
  await c.alAnotar();
  return c.avisar(AVISO);
};

export const alEnviar = (c, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const mensaje = f.elements.message.value.trim();
  if (!mensaje) return mostrarError(f, FALTA_EL_MENSAJE);
  return enviar(c, f, mensaje);
};
