import { onEscape } from '../../ui/dialog.js';
import { closePickers, openPicker } from '../../ui/picker.js';
import { anotarEnElBridge, companerosDelBridge, traspasarEnElBridge } from './ayudantes-bridge.js';
import { avisoAlCompanero, avisoAlEquipo, conoceElOrigen, equipoDe, faltaParaTraspasar, notaDeTraspaso, origenDe } from './ayudantes-reglas.js';
import { formularioHtml } from './ayudantes-vista.js';
import { FORMULARIO, NO_SE_TRASPASO } from './constantes.js';

export const abrir = async (t, issue, alCerrar) => {
  const companeros = (await companerosDelBridge(t.api)).filter((persona) => conoceElOrigen(persona.groups, issue));
  Object.assign(t, { id: issue.id, alCerrar, companeros });
  t.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-del-traspaso">${formularioHtml(issue.id, { companeros, nadie: `Nadie más tiene el conocimiento de ${origenDe(issue)}` })}</div>`);
  t.raiz.querySelector('#iss-f-comment').focus();
  t.alEscape = onEscape(() => (openPicker(t.raiz) ? closePickers(t.raiz) : alCerrar()));
};

export const cerrar = (t) => {
  t.alEscape?.();
  Object.assign(t, { id: null, alCerrar: null, alEscape: null, companeros: [] });
};

const esconderError = (f) => {
  f.querySelector('.iss-act-err').hidden = true;
};

const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto;
  error.hidden = false;
};

const cambiarModo = (f, modo) => {
  closePickers(f);
  f.elements.mode.value = modo;
  f.querySelectorAll('[data-transfer-mode]').forEach((boton) => boton.setAttribute('aria-pressed', String(boton.dataset.transferMode === modo)));
  f.querySelectorAll('[data-transfer-pane]').forEach((panel) => { panel.hidden = panel.dataset.transferPane !== modo; });
  esconderError(f);
};

export const alPulsar = (evento) => {
  const boton = evento.target.closest(`${FORMULARIO} [data-transfer-mode]`);
  if (boton) cambiarModo(boton.closest(FORMULARIO), boton.dataset.transferMode);
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};

const fallido = (t, f, boton, error) => {
  if (!f.isConnected) return t.avisar(`${NO_SE_TRASPASO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const guardar = async (t, f, { enviar, despues, aviso }) => {
  const { alCerrar } = t;
  const boton = f.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    await enviar();
  } catch (error) {
    return fallido(t, f, boton, error);
  }
  if (f.isConnected) alCerrar();
  await despues();
  return t.avisar(aviso);
};

const aUnCompanero = (t, f, campos) => guardar(t, f, {
  enviar: () => traspasarEnElBridge(t.api, t.id, campos.to, campos.comment.trim()),
  despues: t.alTraspasar,
  aviso: avisoAlCompanero(t.companeros.find((persona) => persona.id === campos.to).name),
});

const aOtroEquipo = (t, f, campos) => {
  const equipo = equipoDe(campos.team);
  return guardar(t, f, { enviar: () => anotarEnElBridge(t.api, t.id, notaDeTraspaso(equipo, campos.comment)), despues: t.alAnotar, aviso: avisoAlEquipo(equipo) });
};

export const alEnviar = (t, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  const campos = Object.fromEntries(new FormData(f));
  const falta = faltaParaTraspasar(campos);
  if (falta) return mostrarError(f, `Falta: ${falta}.`);
  return (campos.mode === 'team' ? aOtroEquipo : aUnCompanero)(t, f, campos);
};
