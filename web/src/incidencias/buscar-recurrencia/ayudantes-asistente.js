import { onEscape } from '../../ui/dialog.js';
import { esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { agruparEnElBridge, antecedentesEnElBridge, candidatasDelBridge, sinRecurrenciaEnElBridge, vincularEnElBridge, traduccionDelBridge } from './ayudantes-bridge.js';
import { avisoDeGrupo, avisoDeVinculo } from './ayudantes-reglas.js';
import { marcoHtml } from './ayudantes-marco.js';
import { pasosHtml } from './ayudantes-pasos.js';
import { cuerposHtml, pieHtml } from './ayudantes-vista.js';
import { AVISO_ANTECEDENTES, BOTONES, CON_MARCA, CUERPO, DETALLE, ELIGE_LA_PADRE, ESCENARIO, FICHA_DE_PADRE, FORMULARIO, IR_A_PASO, PADRE, PASOS, POR_TRADUCIR, SERIE, SIN_MARCAR, SIN_RECURRENCIA, SIN_TRADUCIR, TITULO } from './constantes.js';

const marcadas = (f, nombre) => [...f.querySelectorAll(`input[name=${nombre}]:checked`)].map((casilla) => casilla.value);

const formularioDe = (b, id) => [...b.raiz.querySelectorAll(FORMULARIO)].find((f) => f.dataset.issue === id);

const ajustarBotones = (f) => {
  const marcada = f.querySelector(`[data-cuerpo="${f.dataset.paso}"] input:checked`) !== null;
  f.querySelectorAll(SIN_MARCAR).forEach((boton) => { boton.hidden = marcada; });
  f.querySelectorAll(CON_MARCA).forEach((boton) => { boton.hidden = !marcada; });
};

const pintarPaso = (b, id, paso) => {
  const f = formularioDe(b, id);
  if (!f) return;
  b.visto = Math.max(b.visto, paso);
  f.dataset.paso = String(paso);
  f.querySelector(TITULO).textContent = PASOS[paso - 1].title;
  f.querySelector(SERIE).outerHTML = pasosHtml(paso, b.visto, b.guardado);
  f.querySelectorAll(CUERPO).forEach((cuerpo) => { cuerpo.hidden = cuerpo.dataset.cuerpo !== String(paso); });
  f.querySelector(BOTONES).innerHTML = pieHtml(paso, b.candidatas);
  ajustarBotones(f);
  esconderError(f);
};

const encender = (f, encendidos) => f.querySelectorAll('button:not([data-act-cancel])').forEach((boton) => { boton.disabled = !encendidos; });

const soltar = (f) => {
  delete f.dataset.ocupada;
  encender(f, true);
};

const hacer = async (b, f, peticion, despues) => {
  if (f.dataset.ocupada) return;
  f.dataset.ocupada = 'true';
  encender(f, false);
  let respuesta;
  try {
    respuesta = await peticion();
  } catch (error) {
    soltar(f);
    if (f.isConnected) mostrarError(f, error.message);
    else b.avisar(error.message);
    return;
  }
  soltar(f);
  despues(respuesta);
};

const vincular = (b, f) => {
  const id = f.dataset.issue;
  const [padre] = marcadas(f, 'parent');
  if (!padre) return mostrarError(f, ELIGE_LA_PADRE);
  return hacer(b, f, () => vincularEnElBridge(b.api, id, padre), (respuesta) => {
    if (f.isConnected) b.alCerrar();
    b.alVincular();
    b.avisar(avisoDeVinculo(respuesta));
  });
};

const agrupar = (b, f) => {
  const id = f.dataset.issue;
  return hacer(b, f, () => agruparEnElBridge(b.api, id, { children: marcadas(f, 'child'), problem: f.elements.problem.value }), (respuesta) => {
    Object.assign(b, { padre: respuesta.parent, guardado: true });
    b.alCambiar(id, respuesta.family);
    b.avisar(avisoDeGrupo(respuesta));
    pintarPaso(b, id, 3);
  });
};

const sinRecurrencia = (b, f) => {
  const id = f.dataset.issue;
  return hacer(b, f, () => sinRecurrenciaEnElBridge(b.api, id), () => {
    b.guardado = true;
    b.alCambiar(id, null);
    pintarPaso(b, id, 3);
  });
};

const terminar = (b, f) => {
  const id = f.dataset.issue;
  return hacer(b, f, () => antecedentesEnElBridge(b.api, id, marcadas(f, 'antecedent')), (respuesta) => {
    const abierta = f.isConnected;
    if (abierta) b.alCerrar();
    b.alCambiar(id, respuesta.family);
    b.avisar(AVISO_ANTECEDENTES);
    if (abierta && b.padre && b.padre !== id) b.alAbrirPadre(b.padre);
  });
};

const ENVIAR = { 1: vincular, 2: agrupar, 3: terminar };

export const abrir = async (b, issue, alCerrar) => {
  const hueco = b.hueco(issue.id);
  if (!hueco) return;
  Object.assign(b, { alCerrar, abierta: issue.id, candidatas: null, padre: null, visto: 1, guardado: false });
  hueco.innerHTML = marcoHtml(issue.id, b.logo);
  b.alEscape = onEscape(alCerrar);
  try {
    b.candidatas = await candidatasDelBridge(b.api, issue.id);
  } catch (error) {
    const f = formularioDe(b, issue.id);
    if (!f) return;
    f.querySelector(ESCENARIO).innerHTML = '';
    mostrarError(f, error.message);
    return;
  }
  const f = formularioDe(b, issue.id);
  if (!f) return;
  f.querySelector(ESCENARIO).innerHTML = cuerposHtml(b.candidatas);
  pintarPaso(b, issue.id, 1);
};

export const cerrar = (b) => {
  b.alEscape?.();
  if (b.abierta) b.alSalir(b.abierta);
  Object.assign(b, { alCerrar: null, alEscape: null, abierta: null });
};

export const alEnviar = (b, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  ENVIAR[f.dataset.paso](b, f);
};

export const alPulsar = (b, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  const destino = evento.target.closest(IR_A_PASO);
  if (destino && !f.dataset.ocupada) pintarPaso(b, f.dataset.issue, Number(destino.dataset.irAPaso));
  if (evento.target.closest(SIN_RECURRENCIA)) sinRecurrencia(b, f);
};

export const alElegir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) ajustarBotones(f);
};

export const alSoltarLaPadre = (evento) => {
  const ficha = !evento.target.matches(PADRE) && evento.target.closest(`${FORMULARIO} ${FICHA_DE_PADRE}`);
  const radio = ficha && ficha.querySelector(PADRE);
  if (!radio?.checked || evento.detail > 1 || evento.defaultPrevented) return;
  evento.preventDefault();
  radio.checked = false;
  radio.dispatchEvent(new Event('change', { bubbles: true }));
};

export const alDesplegar = async (b, evento) => {
  const nota = evento.target.matches(DETALLE) && evento.target.open && evento.target.closest(FORMULARIO) && evento.target.querySelector(POR_TRADUCIR);
  if (!nota) return;
  const id = nota.dataset.traducir;
  delete nota.dataset.traducir;
  nota.innerHTML = b.logo;
  try {
    const { text, translated } = await traduccionDelBridge(b.api, id);
    nota.textContent = text;
    if (!translated) nota.insertAdjacentHTML('afterend', SIN_TRADUCIR);
  } catch (error) {
    nota.textContent = error.message;
    nota.dataset.traducir = id;
  }
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};
