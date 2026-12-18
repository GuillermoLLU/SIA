import { pickClick } from '../../ui/picker.js';
import { categoriasQueCasan, etiquetaDeCategoria } from './ayudantes-reglas.js';
import { callarLaSugerencia } from './ayudantes-sugerencia.js';
import { FORMULARIO, SIN_ANALIZAR } from './constantes.js';

const pintarBusqueda = (f, visibles) => {
  const caja = f.querySelector('[data-cats]');
  caja.querySelectorAll('[data-pick-opt]').forEach((opcion) => { opcion.hidden = !visibles.includes(opcion.dataset.pickOpt); });
  caja.querySelector('.rv-catbox-none').hidden = visibles.length > 0;
  caja.querySelector('[data-cat-search]').setAttribute('aria-expanded', 'true');
  caja.querySelector('.pick-list').hidden = false;
};

const asentarCategoria = (r, f) => {
  f.querySelector('[data-cat-search]').value = etiquetaDeCategoria(r.categorias, f.elements.category.value);
};

const reiniciarLista = (f) => {
  f.querySelectorAll('[data-cats] [data-pick-opt]').forEach((opcion) => { opcion.hidden = false; });
  f.querySelector('[data-cats] .rv-catbox-none').hidden = true;
};

const mostrarLosMotivos = (f) => {
  const motivos = f.querySelector('[data-unanalyzed]');
  const tocan = f.elements.category.value === SIN_ANALIZAR;
  motivos.hidden = !tocan;
  motivos.disabled = !tocan;
  if (!tocan) motivos.querySelectorAll('input').forEach((opcion) => { opcion.checked = false; });
};

export const alBuscarCategoria = (r, evento) => {
  if (!evento.target.matches(`${FORMULARIO} [data-cat-search]`)) return;
  const f = evento.target.form;
  f.elements.category.value = '';
  callarLaSugerencia(f);
  mostrarLosMotivos(f);
  pintarBusqueda(f, categoriasQueCasan(r.categorias, evento.target.value));
};

export const alElegirCategoria = (r, evento) => {
  if (!evento.target.matches(`${FORMULARIO} [name="category"]`)) return;
  asentarCategoria(r, evento.target.form);
  callarLaSugerencia(evento.target.form);
  mostrarLosMotivos(evento.target.form);
  reiniciarLista(evento.target.form);
};

export const alSalirDeLaBusqueda = (r, evento) => {
  if (evento.target.matches(`${FORMULARIO} [data-cat-search]`)) asentarCategoria(r, evento.target.form);
};

export const alPulsarLaLista = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (f && pickClick(f, evento.target)) evento.stopPropagation();
};
