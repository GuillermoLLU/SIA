import { ajustarNotas } from './ayudantes-ajustar.js';
import { seguimientoDelBridge } from './ayudantes-bridge.js';
import { cuantasNotas, entradasDe } from './ayudantes-notas.js';
import { abiertaHtml, plegadaHtml } from './ayudantes-vista-notas.js';
import { listaHtml, panelHtml, pestanaHtml } from './ayudantes-vista.js';
import { LISTA } from './constantes.js';

const vigilar = (s, lista) => {
  if (lista !== s.vigilada) {
    s.medidor.disconnect();
    s.medidor.observe(lista);
    s.vigilada = lista;
  }
  return lista;
};

const medir = (s, lista) => {
  ajustarNotas(vigilar(s, lista));
  return lista;
};

export const ajustar = (s) => {
  const lista = s.raiz.querySelector(LISTA);
  return lista && medir(s, lista);
};

const bajarAlFinal = (lista) => {
  const desplazable = lista.closest('[data-notes-scroll]');
  desplazable.scrollTop = desplazable.scrollHeight;
};

const contarEnLaPestana = (s, lista) => {
  s.raiz.querySelector('[data-wtab="notes"]').innerHTML = pestanaHtml(lista.querySelectorAll('.nt-item, .nt-call').length);
  return lista;
};

export const mostrar = (s, issue, timeline) => {
  Object.assign(s, { issue, entradas: entradasDe(issue.worklog, timeline), abiertas: new Set() });
  return panelHtml({ issue, entradas: s.entradas, yoId: s.yo.id, ahora: new Date() });
};

export const pestana = (s) => pestanaHtml(cuantasNotas(s.entradas));

export const repintar = (s) => {
  const lista = s.raiz.querySelector(LISTA);
  if (!lista) return null;
  lista.innerHTML = listaHtml({ issue: s.issue, entradas: s.entradas, abiertas: s.abiertas, yoId: s.yo.id, ahora: new Date() });
  return medir(s, lista);
};

export const ponerseAlDia = async (s) => {
  if (!s.issue) return;
  s.entradas = entradasDe(s.issue.worklog, await seguimientoDelBridge(s.api, s.issue.id));
  const lista = repintar(s);
  if (lista) bajarAlFinal(contarEnLaPestana(s, lista));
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

export const alEnsenar = (s) => bajarAlFinal(ajustar(s));

export const alClicar = (s, evento) => {
  const pliegue = evento.target.closest(`${LISTA} [data-note-fold]`);
  if (pliegue && evento.detail < 2) alternar(s, pliegue.closest('[data-note-key]').dataset.noteKey);
};

export const alPulsar = (s, evento) => {
  if (!evento.target.matches(`${LISTA} [data-note-fold]`) || (evento.key !== 'Enter' && evento.key !== ' ')) return;
  evento.preventDefault();
  alternar(s, evento.target.closest('[data-note-key]').dataset.noteKey);
};
