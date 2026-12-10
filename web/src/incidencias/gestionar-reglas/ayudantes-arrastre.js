import { colocarCriterio, puestoEn, sinCriterio } from './ayudantes-reglas.js';
import { pintar } from './ayudantes-pantalla.js';

const quedan = (p, lista) => [...lista.querySelectorAll('.pr-chip[data-chip]')].filter((ficha) => ficha.dataset.chip !== p.arrastrando);

const mitades = (fichas) => fichas.map((ficha) => {
  const caja = ficha.getBoundingClientRect();
  return caja.top + caja.height / 2;
});

const quitarMarcas = (host) => {
  host.querySelectorAll('.pr-drop-line').forEach((linea) => linea.remove());
  host.querySelectorAll('.pr-col.over').forEach((columna) => columna.classList.remove('over'));
};

const marcarElPuesto = (p, lista, y) => {
  const fichas = quedan(p, lista);
  const puesto = puestoEn(mitades(fichas), y);
  const linea = document.createElement('li');
  linea.className = 'pr-drop-line';
  linea.dataset.marca = 'puesto-al-soltar';
  if (puesto < fichas.length) fichas[puesto].before(linea);
  else lista.append(linea);
};

const enLaRegla = (p, columna, y) => colocarCriterio(p.borrador, p.arrastrando, puestoEn(mitades(quedan(p, columna.querySelector('[data-chosen]'))), y));

const fuera = (p) => sinCriterio(p.borrador, p.arrastrando);

export const alArrastrar = (p, evento) => {
  const ficha = evento.target.closest('.pr-chip.act');
  if (!ficha) return;
  p.arrastrando = ficha.dataset.chip;
  evento.dataTransfer.effectAllowed = 'move';
  evento.dataTransfer.setData('text/plain', p.arrastrando);
  requestAnimationFrame(() => ficha.classList.add('dragging'));
};

export const alTerminarDeArrastrar = (p) => {
  p.arrastrando = null;
  quitarMarcas(p.host);
  p.host.querySelectorAll('.dragging').forEach((ficha) => ficha.classList.remove('dragging'));
};

export const alPasarPorEncima = (p, evento) => {
  const columna = evento.target.closest('[data-col]');
  if (!columna || !p.arrastrando) return;
  evento.preventDefault();
  evento.dataTransfer.dropEffect = 'move';
  quitarMarcas(p.host);
  columna.classList.add('over');
  if (columna.dataset.col === 'chosen') marcarElPuesto(p, columna.querySelector('[data-chosen]'), evento.clientY);
};

export const alSoltar = (p, evento) => {
  evento.preventDefault();
  const columna = evento.target.closest('[data-col]');
  p.borrador = (columna.dataset.col === 'chosen' ? enLaRegla : fuera)(p, columna, evento.clientY);
  p.arrastrando = null;
  pintar(p);
};
