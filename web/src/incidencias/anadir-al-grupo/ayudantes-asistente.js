import { onEscape } from '../../ui/dialog.js';
import { esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { anadirEnElBridge, antecedentesEnElBridge, candidatasDelBridge, traduccionDelBridge } from './ayudantes-bridge.js';
import { marcoHtml } from './ayudantes-marco.js';
import { pasosHtml } from './ayudantes-pasos.js';
import { avisoDeAnadir } from './ayudantes-reglas.js';
import { cuerposHtml, pieHtml } from './ayudantes-vista.js';
import { ANADIR, AVISO_ANTECEDENTES, BOTONES, CON_MARCA, CUERPO, DETALLE, ESCENARIO, FORMULARIO, IR_A_PASO, PASOS, POR_TRADUCIR, SERIE, SIN_MARCAR, SIN_TRADUCIR, TERMINAR, TITULO } from './constantes.js';

const marcadas = (f, nombre) => [...f.querySelectorAll(`input[name=${nombre}]:checked`)].map((casilla) => casilla.value);

const formularioDe = (a, id) => [...a.raiz.querySelectorAll(FORMULARIO)].find((f) => f.dataset.issue === id);

const ajustarBotones = (f) => {
  const marcada = f.querySelector(`[data-cuerpo="${f.dataset.paso}"] input:checked`) !== null;
  f.querySelectorAll(SIN_MARCAR).forEach((boton) => { boton.hidden = marcada; });
  f.querySelectorAll(CON_MARCA).forEach((boton) => { boton.hidden = !marcada; });
};

const pintarPaso = (a, id, paso) => {
  const f = formularioDe(a, id);
  if (!f) return;
  a.visto = Math.max(a.visto, paso);
  f.dataset.paso = String(paso);
  f.querySelector(TITULO).textContent = PASOS[paso - 1].title;
  f.querySelector(SERIE).outerHTML = pasosHtml(paso, a.visto, a.guardado);
  f.querySelectorAll(CUERPO).forEach((cuerpo) => { cuerpo.hidden = cuerpo.dataset.cuerpo !== String(paso); });
  f.querySelector(BOTONES).innerHTML = pieHtml(paso, a.candidatas);
  ajustarBotones(f);
  esconderError(f);
};

const encender = (f, encendidos) => f.querySelectorAll('button:not([data-act-cancel])').forEach((boton) => { boton.disabled = !encendidos; });

const soltar = (f) => {
  delete f.dataset.ocupada;
  encender(f, true);
};

const hacer = async (a, f, peticion, despues) => {
  f.dataset.ocupada = 'true';
  encender(f, false);
  let respuesta;
  try {
    respuesta = await peticion();
  } catch (error) {
    soltar(f);
    if (f.isConnected) mostrarError(f, error.message);
    else a.avisar(error.message);
    return;
  }
  soltar(f);
  despues(respuesta);
};

const anadir = (a, f) => {
  const id = f.dataset.issue;
  return hacer(a, f, () => anadirEnElBridge(a.api, id, marcadas(f, 'child')), (respuesta) => {
    a.guardado = true;
    a.alCambiar(id, respuesta.family);
    a.avisar(avisoDeAnadir(respuesta));
    pintarPaso(a, id, 3);
  });
};

const terminar = (a, f) => {
  const id = f.dataset.issue;
  return hacer(a, f, () => antecedentesEnElBridge(a.api, id, marcadas(f, 'antecedent')), (respuesta) => {
    if (f.isConnected) a.alCerrar();
    a.alCambiar(id, respuesta.family);
    a.avisar(AVISO_ANTECEDENTES);
  });
};

export const abrir = async (a, issue, alCerrar, primerPaso) => {
  const hueco = a.hueco(issue.id);
  if (!hueco) return;
  Object.assign(a, { alCerrar, abierta: issue.id, candidatas: null, visto: primerPaso, guardado: false });
  hueco.innerHTML = marcoHtml(issue.id, a.logo);
  a.alEscape = onEscape(alCerrar);
  try {
    a.candidatas = await candidatasDelBridge(a.api, issue.id);
  } catch (error) {
    const f = formularioDe(a, issue.id);
    if (!f) return;
    f.querySelector(ESCENARIO).innerHTML = '';
    mostrarError(f, error.message);
    return;
  }
  const f = formularioDe(a, issue.id);
  if (!f) return;
  f.querySelector(ESCENARIO).innerHTML = cuerposHtml(a.candidatas);
  pintarPaso(a, issue.id, primerPaso);
};

export const cerrar = (a) => {
  a.alEscape?.();
  if (a.abierta) a.alSalir(a.abierta);
  Object.assign(a, { alCerrar: null, alEscape: null, abierta: null });
};

export const alEnviar = (evento) => {
  if (evento.target.closest(FORMULARIO)) evento.preventDefault();
};

export const alPulsar = (a, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  const destino = evento.target.closest(IR_A_PASO);
  if (destino && !f.dataset.ocupada) pintarPaso(a, f.dataset.issue, Number(destino.dataset.irAPaso));
  if (evento.target.closest(ANADIR)) anadir(a, f);
  if (evento.target.closest(TERMINAR)) terminar(a, f);
};

export const alElegir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) ajustarBotones(f);
};

export const alDesplegar = async (a, evento) => {
  const nota = evento.target.matches(DETALLE) && evento.target.open && evento.target.closest(FORMULARIO) && evento.target.querySelector(POR_TRADUCIR);
  if (!nota) return;
  const id = nota.dataset.traducir;
  delete nota.dataset.traducir;
  nota.innerHTML = a.logo;
  try {
    const { text, translated } = await traduccionDelBridge(a.api, id);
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
