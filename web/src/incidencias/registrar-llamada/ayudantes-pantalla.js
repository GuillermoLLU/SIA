import { onEscape } from '../../ui/dialog.js';
import { anotarEnElBridge } from './ayudantes-bridge.js';
import { avisoDeLlamada, faltaParaLlamar, notaDeLlamada, telefonoPropuesto } from './ayudantes-reglas.js';
import { formularioHtml } from './ayudantes-vista.js';
import { FORMULARIO, NO_SE_GUARDO } from './constantes.js';

export const abrir = (l, id, entradas, descripcion, alCerrar) => {
  const propuesto = telefonoPropuesto(entradas, descripcion);
  Object.assign(l, { id, alCerrar });
  l.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-la-llamada">${formularioHtml(id, propuesto)}</div>`);
  l.raiz.querySelector(propuesto.phone ? '#iss-f-comment' : '#iss-f-phone').focus();
  l.alEscape = onEscape(alCerrar);
};

export const cerrar = (l) => {
  l.alEscape?.();
  Object.assign(l, { id: null, alCerrar: null, alEscape: null });
};

export const alEscribir = (evento) => {
  evento.target.closest(FORMULARIO)?.querySelector('.iss-act-err').setAttribute('hidden', '');
};

const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto;
  error.hidden = false;
};

const botones = (f, apagados) => f.querySelectorAll('[type=submit]').forEach((boton) => { boton.disabled = apagados; });

const fallido = (l, f, error) => {
  if (!f.isConnected) return l.avisar(`${NO_SE_GUARDO}${error.message}`);
  botones(f, false);
  return mostrarError(f, error.message);
};

const guardar = async (l, f, campos, atendida) => {
  const { id, alCerrar } = l;
  botones(f, true);
  try {
    await anotarEnElBridge(l.api, id, notaDeLlamada(campos, atendida));
  } catch (error) {
    return fallido(l, f, error);
  }
  if (f.isConnected) alCerrar();
  await l.alRegistrar();
  return l.avisar(avisoDeLlamada(atendida));
};

export const alEnviar = (l, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const campos = Object.fromEntries(new FormData(f));
  const atendida = evento.submitter.value === 'answered';
  const falta = faltaParaLlamar(campos, atendida);
  return falta ? mostrarError(f, falta) : guardar(l, f, campos, atendida);
};
