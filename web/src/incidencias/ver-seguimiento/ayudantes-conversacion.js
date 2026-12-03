import { ajustarNotas } from './ayudantes-ajustar.js';
import { seguimientoDelBridge } from './ayudantes-bridge.js';
import { cuantasNotas, entradasDe } from './ayudantes-notas.js';
import { abiertaHtml, plegadaHtml } from './ayudantes-vista-notas.js';
import { listaHtml, panelHtml, pestanaHtml } from './ayudantes-vista.js';
import { LISTA } from './constantes.js';

const vigilar = (s, lista) => {
  if (lista === s.vigilada) return;
  s.medidor.disconnect();
  s.medidor.observe(lista);
  s.vigilada = lista;
};

export const ajustar = (s) => {
  const lista = s.raiz.querySelector(LISTA);
  if (!lista) return;
  vigilar(s, lista);
  ajustarNotas(lista);
};

const alFinal = (s) => {
  const desplazable = s.raiz.querySelector('[data-notes-scroll]');
  if (desplazable) desplazable.scrollTop = desplazable.scrollHeight;
};

export const mostrar = (s, issue, timeline) => {
  Object.assign(s, { issue, entradas: entradasDe(issue.worklog, timeline), abiertas: new Set() });
  const datos = { issue, entradas: s.entradas, yoId: s.yo.id, ahora: new Date() };
  return { pestana: pestanaHtml(cuantasNotas(s.entradas)), panel: panelHtml(datos) };
};

export const repintar = (s) => {
  const lista = s.raiz.querySelector(LISTA);
  if (lista) lista.innerHTML = listaHtml({ issue: s.issue, entradas: s.entradas, abiertas: s.abiertas, yoId: s.yo.id, ahora: new Date() });
  const pestana = s.raiz.querySelector('[data-wtab="notes"]');
  if (pestana) pestana.innerHTML = pestanaHtml(cuantasNotas(s.entradas));
  ajustar(s);
};

export const ponerseAlDia = async (s) => {
  if (!s.issue) return;
  s.entradas = entradasDe(s.issue.worklog, await seguimientoDelBridge(s.api, s.issue.id));
  repintar(s);
  alFinal(s);
};

export const entrada = (s, clave) => s.entradas.find((e) => e.key === clave);

const pintarUna = (s, clave) => {
  const elemento = [...s.raiz.querySelectorAll(`${LISTA} [data-note-key]`)].find((li) => li.dataset.noteKey === clave);
  const e = entrada(s, clave);
  elemento.outerHTML = s.abiertas.has(clave) ? abiertaHtml(e, s.yo.id, new Date()) : plegadaHtml(e, s.yo.id, new Date());
  ajustar(s);
};

export const abrir = (s, clave) => {
  if (s.abiertas.has(clave)) return;
  s.abiertas.add(clave);
  pintarUna(s, clave);
};

const alternar = (s, clave) => {
  if (/\S/.test(String(s.raiz.ownerDocument.getSelection()))) return;
  if (s.abiertas.has(clave)) s.abiertas.delete(clave);
  else s.abiertas.add(clave);
  pintarUna(s, clave);
};

export const alEnsenar = (s) => {
  ajustar(s);
  alFinal(s);
};

export const alClicar = (s, evento) => {
  const pliegue = evento.target.closest(`${LISTA} [data-note-fold]`);
  if (pliegue) alternar(s, pliegue.closest('[data-note-key]').dataset.noteKey);
};

export const alPulsar = (s, evento) => {
  if (!evento.target.matches(`${LISTA} [data-note-fold]`) || (evento.key !== 'Enter' && evento.key !== ' ')) return;
  evento.preventDefault();
  alternar(s, evento.target.closest('[data-note-key]').dataset.noteKey);
};
