import { onEscape } from '../../ui/dialog.js';
import { acabar } from './ayudantes-acabar.js';
import { abrirEnElBridge } from './ayudantes-bridge.js';
import { guardarLoPendiente } from './ayudantes-borrador.js';
import { fundir, seguirElTemporizador } from './ayudantes-borrador-del-ticket.js';
import { soltarLosFicheros } from './ayudantes-ficheros.js';
import { formulario } from './ayudantes-formulario.js';
import { irAlPaso } from './ayudantes-pasos.js';
import { pintarPie } from './ayudantes-pie.js';
import { pasoDondeSeguir } from './ayudantes-reglas.js';
import { mayorImagen } from './ayudantes-textos.js';
import { buscarEscalados } from './ayudantes-tickets.js';
import { bloqueadoHtml, buscandoHtml, formularioHtml } from './ayudantes-vista.js';
import { BUSQUEDA_MS, CON_AYUDA, LLEGADA_MS } from './constantes.js';

const llegar = (f) => {
  f.removeAttribute('aria-busy');
  f.classList.replace('searching', 'arriving');
  setTimeout(() => f.classList.remove('arriving'), LLEGADA_MS);
};

const buscarPrimero = async (e, f) => {
  f.classList.add('searching');
  f.setAttribute('aria-busy', 'true');
  f.querySelector('.rv-body').insertAdjacentHTML('afterbegin', buscandoHtml());
  const caja = f.querySelector('.iss-esc-searching');
  await new Promise((listo) => { seguirElTemporizador(e)(setTimeout(listo, BUSQUEDA_MS)); });
  await fundir(e, caja.querySelector('[data-loader]'));
  caja.remove();
  llegar(f);
  (f.querySelector('.iss-esc-open [name="linked"]:checked') ?? f.querySelector('.iss-esc-open [name="linked"]') ?? f.elements.linkedOther).focus();
};

const empezar = (e, inicio, enlace) => {
  e.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-escalar">${formularioHtml({ issue: e.issue, destinos: e.destinos, encontrados: e.encontrados, comprobado: inicio.check, guardado: inicio.draft, enlace })}</div>`);
  const f = formulario(e);
  pintarPie(f);
  const paso = pasoDondeSeguir(inicio.draft, { destinos: e.destinos, issue: e.issue });
  return paso > 1 ? irAlPaso(e, f, paso) : buscarPrimero(e, f);
};

const bloquear = (e, id, comprobado) => {
  e.raiz.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-marca="ventana-de-escalar">${bloqueadoHtml(id, comprobado)}</div>`);
  e.raiz.querySelector('[data-escalate-chat]').focus();
};

export const abrir = async (e, issue, enlace, alCerrar) => {
  await e.guardando;
  const inicio = await abrirEnElBridge(e.api, issue.id);
  Object.assign(e, { abierta: issue.id, issue, comprobado: inicio.check, encontrados: buscarEscalados(issue, e.abiertos), alCerrar, ficheros: [], ultimaImagen: mayorImagen(inicio.draft?.reason), hecho: null, vez: e.vez + 1 });
  e.alEscape = onEscape(alCerrar);
  if (inicio.check.missing.length) return bloquear(e, issue.id, inicio.check);
  const { promise: cerrada, resolve: alCerrarse } = Promise.withResolvers();
  e.alCerrarse = alCerrarse;
  return Promise.race([empezar(e, inicio, enlace), cerrada]);
};

const avisarLoHecho = (e) => {
  const hecha = e.hecho;
  e.hecho = null;
  acabar(e, hecha);
};

export const cerrar = (e) => {
  guardarLoPendiente(e);
  clearTimeout(e.temporizador);
  clearTimeout(e.temporizadorDelDetalle);
  e.alEscape?.();
  e.alEscapeDelDetalle?.();
  e.alCerrarse?.();
  soltarLosFicheros(e);
  Object.assign(e, { temporizador: null, alEscape: null, alEscapeDelDetalle: null, alCerrarse: null, abierta: null, alCerrar: null, ficheros: [], vez: e.vez + 1 });
  if (e.hecho) avisarLoHecho(e);
};

export const alPedirAyuda = (e, evento) => {
  if (!evento.target.closest('[data-escalate-chat]')) return;
  e.alCerrar();
  e.avisar(CON_AYUDA);
};

export const soltar = (e) => {
  cerrar(e);
  e.cursor.remove();
};
