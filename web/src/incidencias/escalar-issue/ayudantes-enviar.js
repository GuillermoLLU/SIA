import { acabar } from './ayudantes-acabar.js';
import { escalarEnElBridge } from './ayudantes-bridge.js';
import { guardarLoPendiente } from './ayudantes-borrador.js';
import { fases, fundir } from './ayudantes-borrador-del-ticket.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { mostrarError } from './ayudantes-formulario.js';
import { completo, irAlPaso, siguiente } from './ayudantes-pasos.js';
import { esUnir, pintarPie } from './ayudantes-pie.js';
import { aQuien, nivelDe, ticketDelFinal } from './ayudantes-tickets.js';
import { fasesDeCierreHtml, finHtml } from './ayudantes-vista-ticket.js';
import { CIERRE_MS, FEED, FORMULARIO, ULTIMO } from './constantes.js';

const hastaQueFalle = (resultado) => resultado.then((error) => error ?? new Promise(() => {}));

const loQueSeVa = (f, unir) => (unir ? [f.querySelector(`[data-rstep="${FEED}"]`)] : [f.querySelector('[data-esc-ticket]'), f.querySelector('[data-esc-cap]')]);

const volverAlTicket = (f) => {
  f.querySelector('[data-esc-ticket]').hidden = false;
  f.querySelector('[data-esc-cap]').hidden = false;
  f.querySelector('[data-step-back]').hidden = false;
  return pintarPie(f);
};

const fallido = (e, f, { volver, boton, error }) => {
  clearTimeout(e.temporizador);
  f.querySelector('[data-loader]').hidden = true;
  boton.disabled = false;
  volver();
  mostrarError(f, error.message);
};

const hecho = async (e, f, campos, enviado) => {
  const cargador = f.querySelector('[data-loader]');
  await fundir(e, cargador);
  e.hecho = { target: aQuien(campos, e.destinos), mode: campos.mode, result: enviado };
  const caja = f.querySelector('[data-esc-done]');
  caja.innerHTML = finHtml(ticketDelFinal(campos, e.destinos), e.hecho.target, e.hecho.mode, e.issue.status === 'RESOLVED', enviado);
  caja.hidden = false;
  const cerrar = f.querySelector('[data-esc-close]');
  cerrar.hidden = false;
  f.querySelector('[data-autosave]').hidden = true;
  cerrar.focus({ preventScroll: true });
};

const escalar = async (e, f, boton) => {
  const unir = esUnir(f);
  const id = e.abierta;
  // el destino con su nombre (nota [NUEVO ESCALADO]) y los parecidos que encontró en Jira (nota de antecedentes); y su
  // nivel: a un N3, el bridge la marca (ITD y bug del sistema)
  const campos = { ...camposDe(f), ...(unir ? {} : { target: aQuien(camposDe(f), e.destinos), jiraFound: e.encontrados.map((uno) => uno.ticket).join(',') }) };
  campos.level = nivelDe(campos, e.destinos);
  guardarLoPendiente(e);
  let enviado = null;
  const resultado = e.guardando.then(() => escalarEnElBridge(e.api, id, campos)).then((hechoEnElBridge) => { enviado = hechoEnElBridge; return null; }, (error) => error);
  f.querySelectorAll('footer .lab-btn').forEach((otro) => { otro.hidden = true; });
  f.querySelector('.rv-steps').hidden = true;
  await Promise.all(loQueSeVa(f, unir).map((elemento) => fundir(e, elemento)));
  if (unir) f.querySelector(`[data-rstep="${ULTIMO}"]`).hidden = false;
  const cargador = f.querySelector('[data-loader]');
  cargador.hidden = false;
  const error = await Promise.race([hastaQueFalle(resultado), fases(e, f, cargador, unir ? 'Actualizando el escalado' : 'Escalando la incidencia', fasesDeCierreHtml(campos.mode, e.issue.status === 'RESOLVED')).then(() => resultado)]);
  if (!f.isConnected) return;
  if (error) return fallido(e, f, { volver: unir ? () => irAlPaso(e, f, FEED) : () => volverAlTicket(f), boton, error });
  return hecho(e, f, campos, enviado);
};

const enUnPaso = (f) => (esUnir(f) ? Number(f.dataset.step) !== FEED : Number(f.dataset.step) < ULTIMO);

const preparado = (e, f) => (esUnir(f) ? completo(e, f, FEED) : 'viewing' in f.dataset);

const enviar = (e, f) => {
  if (enUnPaso(f)) return siguiente(e, f);
  const boton = f.querySelector('[data-confirm-send]');
  if (boton.disabled || !preparado(e, f)) return;
  boton.disabled = true;
  return escalar(e, f, boton);
};

export const alEnviar = (e, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f) return;
  evento.preventDefault();
  enviar(e, f);
};

export const terminar = async (e, f) => {
  if (!e.hecho) return;
  const hecha = e.hecho;
  e.hecho = null;
  f.closest('.iss-modal').classList.add('closing');
  await new Promise((listo) => { setTimeout(listo, CIERRE_MS); });
  return acabar(e, hecha);
};
