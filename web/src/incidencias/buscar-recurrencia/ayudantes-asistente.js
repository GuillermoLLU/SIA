import { onEscape } from '../../ui/dialog.js';
import { esconderError, mostrarError } from '../compartido/ayudantes-ventana.js';
import { agruparEnElBridge, antecedentesEnElBridge, candidatasDelBridge, sinRecurrenciaEnElBridge, vincularEnElBridge } from './ayudantes-bridge.js';
import { avisoDeGrupo, avisoDeVinculo } from './ayudantes-reglas.js';
import { buscandoHtml, paso1Html, paso2Html, paso3Html } from './ayudantes-vista.js';
import { AVISO_ANTECEDENTES, ELIGE_LA_PADRE, FORMULARIO, NINGUNA, SIN_RECURRENCIA } from './constantes.js';

const marcadas = (f, nombre) => [...f.querySelectorAll(`input[name=${nombre}]:checked`)].map((casilla) => casilla.value);

const formularioDe = (b, id) => [...b.raiz.querySelectorAll(FORMULARIO)].find((f) => f.dataset.issue === id);

const pintarPaso = (b, id, paso) => {
  const f = formularioDe(b, id);
  if (!f) return;
  const { parents, loose, history } = b.candidatas;
  f.outerHTML = [paso1Html(id, parents), paso2Html(id, loose), paso3Html(id, history)][paso - 1];
};

const encender = (f, encendidos) => f.querySelectorAll('button:not([data-act-cancel])').forEach((boton) => { boton.disabled = !encendidos; });

const hacer = async (b, f, peticion, despues) => {
  if (f.dataset.ocupada) return;
  f.dataset.ocupada = 'true';
  encender(f, false);
  let respuesta;
  try {
    respuesta = await peticion();
  } catch (error) {
    delete f.dataset.ocupada;
    encender(f, true);
    if (f.isConnected) mostrarError(f, error.message);
    else b.avisar(error.message);
    return;
  }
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
    b.padre = respuesta.parent;
    b.alCambiar(id, respuesta.family);
    b.avisar(avisoDeGrupo(respuesta));
    pintarPaso(b, id, 3);
  });
};

const sinRecurrencia = (b, f) => {
  const id = f.dataset.issue;
  return hacer(b, f, () => sinRecurrenciaEnElBridge(b.api, id), () => {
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
  Object.assign(b, { alCerrar, candidatas: null, padre: null });
  b.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-la-recurrencia">${buscandoHtml(issue.id)}</div>`);
  b.alEscape = onEscape(alCerrar);
  try {
    b.candidatas = await candidatasDelBridge(b.api, issue.id);
  } catch (error) {
    const f = formularioDe(b, issue.id);
    if (f) mostrarError(f, error.message);
    return;
  }
  pintarPaso(b, issue.id, 1);
};

export const cerrar = (b) => {
  b.alEscape?.();
  Object.assign(b, { alCerrar: null, alEscape: null });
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
  if (evento.target.closest(NINGUNA)) pintarPaso(b, f.dataset.issue, 2);
  if (evento.target.closest(SIN_RECURRENCIA)) sinRecurrencia(b, f);
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f) esconderError(f);
};
