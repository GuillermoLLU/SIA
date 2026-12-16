import { onEscape } from '../../ui/dialog.js';
import { esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { agruparEnElBridge, anadirEnElBridge, antecedentesEnElBridge, candidatasDelBridge, sinRecurrenciaEnElBridge, vincularEnElBridge } from './ayudantes-bridge.js';
import { avisoDeAnadir, avisoDeGrupo, avisoDeVinculo } from './ayudantes-reglas.js';
import { marcoHtml } from './ayudantes-marco.js';
import { pasosHtml } from './ayudantes-pasos.js';
import { cuerposAlAnadirHtml, cuerposHtml, pieAlAnadirHtml, pieHtml } from './ayudantes-vista.js';
import { AVISO_ANTECEDENTES, CUERPO, ELIGE_LA_PADRE, ESCENARIO, FORMULARIO, IR_A_PASO, PASOS, PASOS_AL_ANADIR, SERIE, SIN_RECURRENCIA, TITULO } from './constantes.js';

const marcadas = (f, nombre) => [...f.querySelectorAll(`input[name=${nombre}]:checked`)].map((casilla) => casilla.value);

const formularioDe = (b, id) => [...b.raiz.querySelectorAll(FORMULARIO)].find((f) => f.dataset.issue === id);

const pintarPaso = (b, id, paso) => {
  const f = formularioDe(b, id);
  if (!f) return;
  b.visto = Math.max(b.visto, paso);
  f.dataset.paso = String(paso);
  f.querySelector(TITULO).textContent = b.modo.pasos[paso - 1].title;
  f.querySelector(SERIE).outerHTML = pasosHtml(b.modo.pasos, paso, b.visto, b.guardado);
  f.querySelectorAll(CUERPO).forEach((cuerpo) => { cuerpo.hidden = cuerpo.dataset.cuerpo !== String(paso); });
  f.querySelector('footer').innerHTML = b.modo.pie(paso, b.candidatas);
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

const anadir = (b, f) => {
  const id = f.dataset.issue;
  return hacer(b, f, () => anadirEnElBridge(b.api, id, marcadas(f, 'child')), (respuesta) => {
    b.alCambiar(id, respuesta.family);
    b.avisar(avisoDeAnadir(respuesta));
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

const empezar = async (b, issue, alCerrar, modo) => {
  Object.assign(b, { alCerrar, modo, candidatas: null, padre: null, visto: modo.primero, guardado: modo.guardado });
  b.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-la-recurrencia">${marcoHtml(issue.id, b.logo)}</div>`);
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
  f.querySelector(ESCENARIO).innerHTML = modo.cuerpos(b.candidatas);
  pintarPaso(b, issue.id, modo.primero);
};

export const abrir = (b, issue, alCerrar) => empezar(b, issue, alCerrar, { pasos: PASOS, cuerpos: cuerposHtml, pie: pieHtml, envios: { 1: vincular, 2: agrupar, 3: terminar }, primero: 1, guardado: false });

export const abrirParaAnadir = (b, issue, alCerrar) => empezar(b, issue, alCerrar, { pasos: PASOS_AL_ANADIR, cuerpos: cuerposAlAnadirHtml, pie: pieAlAnadirHtml, envios: { 2: anadir, 3: terminar }, primero: 2, guardado: true });

export const cerrar = (b) => {
  b.alEscape?.();
  Object.assign(b, { alCerrar: null, alEscape: null });
};

export const alEnviar = (b, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  b.modo.envios[f.dataset.paso](b, f);
};

export const alPulsar = (b, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  const destino = evento.target.closest(IR_A_PASO);
  if (destino && !f.dataset.ocupada) pintarPaso(b, f.dataset.issue, Number(destino.dataset.irAPaso));
  if (evento.target.closest(SIN_RECURRENCIA)) sinRecurrencia(b, f);
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};
