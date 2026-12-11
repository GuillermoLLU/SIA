import { onEscape } from '../../ui/dialog.js';
import { closePickers, openPicker } from '../../ui/picker.js';
import { companerosDelBridge } from '../compartido/ayudantes-bridge.js';
import { camposDe, esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { aOtroEquipo, aUnCompanero } from './ayudantes-bridge.js';
import { contar, limitar, marcadas, marcarTodas } from './ayudantes-casillas.js';
import { avisoDelTraspaso, equipoDe, faltaParaTraspasar, sobraMotivo, traspasables } from './ayudantes-reglas.js';
import { ventanaHtml } from './ayudantes-vista.js';
import { FORMULARIO, MOTIVO_DE_MAS, NADIE, NO_SE_ABRIO, NO_SE_TRASPASO, SIN_MARCAR } from './constantes.js';

export const abrir = async (t, mesa, alCerrar) => {
  const companeros = await companerosDelBridge(t.api);
  const { enCurso, escaladas } = traspasables(mesa.desk);
  Object.assign(t, { alCerrar, companeros, issues: [...enCurso, ...escaladas] });
  t.raiz.insertAdjacentHTML('beforeend', ventanaHtml({ enCurso, escaladas, companeros, nadie: NADIE }));
  t.alEscape = onEscape(() => (openPicker(t.raiz) ? closePickers(t.raiz) : alCerrar()));
};

export const cerrar = (t) => {
  t.alEscape?.();
  Object.assign(t, { alCerrar: null, alEscape: null, companeros: [], issues: [] });
};

const elegido = (t, f) => (f.elements.mode.value === 'person' ? t.companeros.find((persona) => persona.id === f.elements.to.value) : undefined);

const cambiarModo = (t, f, modo) => {
  closePickers(f);
  f.elements.mode.value = modo;
  f.querySelectorAll('[data-tv-mode]').forEach((boton) => boton.setAttribute('aria-pressed', String(boton.dataset.tvMode === modo)));
  f.querySelectorAll('[data-tv-pane]').forEach((panel) => { panel.hidden = panel.dataset.tvPane !== modo; });
  esconderError(f);
  limitar(f, t.issues, elegido(t, f));
};

export const alPulsar = (t, evento) => {
  const modo = evento.target.closest(`${FORMULARIO} [data-tv-mode]`);
  if (modo) cambiarModo(t, modo.closest(FORMULARIO), modo.dataset.tvMode);
};

export const alCambiar = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  esconderError(f);
  if (evento.target.matches('[data-tv-all]')) marcarTodas(f, evento.target.checked);
  else contar(f);
};

export const alEscribir = (t, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  esconderError(f);
  if (evento.target.name === 'to') limitar(f, t.issues, elegido(t, f));
};

const queFalla = (f, campos) => {
  if (!marcadas(f).length) return SIN_MARCAR;
  const falta = faltaParaTraspasar(campos);
  if (falta) return `Falta: ${falta}.`;
  return sobraMotivo(campos) ? MOTIVO_DE_MAS : undefined;
};

const destinoDe = (t, campos) => (campos.mode === 'team' ? equipoDe(campos.team).name : t.companeros.find((persona) => persona.id === campos.to).name);

const fallido = (t, f, boton, error) => {
  if (!f.isConnected) return t.avisarDelFallo(`${NO_SE_TRASPASO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const traspasar = async (t, f, campos) => {
  const { alCerrar } = t;
  const boton = f.querySelector('[type=submit]');
  const destino = destinoDe(t, campos);
  const enviar = campos.mode === 'team' ? aOtroEquipo : aUnCompanero;
  boton.disabled = true;
  let resultados;
  try {
    resultados = await enviar(t.api, marcadas(f), campos);
  } catch (error) {
    return fallido(t, f, boton, error);
  }
  if (f.isConnected) alCerrar();
  await t.alTraspasar();
  const aviso = avisoDelTraspaso(resultados, destino, campos.mode === 'team');
  return aviso.error ? t.avisarDelFallo(aviso.texto) : t.avisar(aviso.texto);
};

export const alEnviar = (t, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return undefined;
  evento.preventDefault();
  const campos = camposDe(f);
  const fallo = queFalla(f, campos);
  return fallo ? mostrarError(f, fallo) : traspasar(t, f, campos);
};

export const alPulsarElBoton = async (t, evento) => {
  const boton = evento.target.closest('[data-marca="abrir-traspasar-varias"]');
  if (!boton) return;
  boton.disabled = true;
  try {
    await t.alAbrir();
  } catch (error) {
    t.avisarDelFallo(`${NO_SE_ABRIO}${error.message}`);
  } finally {
    boton.disabled = false;
  }
};
