import { esc } from '../../ui/html.js';
import { disponibles, etiquetaDe, guardarApagado, hayCambios } from './ayudantes-reglas.js';
import { DE_CODIGO, REPARTOS, SIN_NOMBRE } from './constantes.js';

const cuantos = (n) => `${n} criterio${n === 1 ? '' : 's'}`;

const detalleDe = (regla) => (regla.kind ? 'de reparto · de serie' : `${cuantos(regla.criteria.length)}${regla.builtin ? ' · de serie' : ''}`);

const elementoDeLaLista = (regla, actual) => `<button type="button" class="pr-item${actual?.id === regla.id ? ' on' : ''}" data-marca="regla" data-rule="${esc(regla.id)}"><b>${esc(regla.label)}</b><small>${detalleDe(regla)}</small></button>`;

export const listaHtml = ({ reglas, actual, borrador }) => `${reglas.map((regla) => elementoDeLaLista(regla, actual)).join('')}${actual ? '' : `<button type="button" class="pr-item on" data-marca="regla" disabled><b>${esc(borrador.name.trim() || SIN_NOMBRE)}</b><small>sin guardar</small></button>`}`;

const ficha = (catalogo, id, puesto, editable) => `<li class="pr-chip${editable ? ' act' : ''}" data-chip="${esc(id)}"${editable ? ' draggable="true" role="button" tabindex="0"' : ''}>${puesto === null ? '' : `<span class="pr-chip-n">${puesto + 1}</span>`}<span class="pr-chip-l">${esc(etiquetaDe(catalogo, id))}</span></li>`;

const elegidos = (catalogo, lista, editable) => `<ol class="pr-chips" data-chosen>${lista.map((id, puesto) => ficha(catalogo, id, puesto, editable)).join('')}${editable && !lista.length ? '<li class="pr-chips-empty" data-marca="hueco-de-la-regla">Arrastra aquí los criterios</li>' : ''}</ol>`;

const deCodigo = ({ catalogo, borrador }) => `<div class="pr-head"><h3 data-marca="regla-de-codigo">${esc(borrador.name)}</h3></div>
        <div class="pr-cols one"><section class="pr-col"><h4 class="pr-sec-h">Orden de la regla</h4>${elegidos(catalogo, borrador.criteria, false)}</section></div>`;

const pasoDelReparto = (texto, puesto) => `<li class="pr-chip"><span class="pr-chip-n">${puesto + 1}</span><span class="pr-chip-l">${esc(texto)}</span></li>`;

const deReparto = ({ actual }) => `<div class="pr-head"><h3 data-marca="regla-de-reparto">${esc(actual.label)}</h3></div>
        <div class="pr-cols one"><section class="pr-col"><h4 class="pr-sec-h">Qué incidencias entran</h4><p class="pr-entran" data-marca="entran-en-la-regla">${esc(REPARTOS[actual.kind].entran)}</p><h4 class="pr-sec-h">Orden de la regla</h4><ol class="pr-chips" data-marca="orden-del-reparto">${REPARTOS[actual.kind].orden.map(pasoDelReparto).join('')}</ol></section></div>`;

const textoDeGuardar = ({ actual, ocupado }) => {
  if (ocupado) return 'Guardando…';
  return actual ? 'Guardar cambios' : 'Crear regla';
};

const pieDelEditor = (p, cambiada) => `<div class="pr-save">
        ${p.borrador.id && !p.actual.builtin ? '<button type="button" class="pr-del" data-delete>Borrar regla</button>' : ''}
        <span class="pr-msg" data-marca="motivo">${esc(p.error)}</span>
        <button type="button" class="lab-btn" data-discard${cambiada ? '' : ' disabled'}>Descartar</button>
        <button type="button" class="lab-btn primary" data-save${guardarApagado(p, cambiada) ? ' disabled' : ''}>${textoDeGuardar(p)}</button>
      </div>`;

const editable = (p) => `<div class="pr-head"><input class="pr-name" data-name value="${esc(p.borrador.name)}" placeholder="Nombre de la regla" aria-label="Nombre de la regla" spellcheck="false" autocomplete="off" /></div>
      <div class="pr-cols">
        <section class="pr-col" data-col="chosen"><h4 class="pr-sec-h">Orden de la regla</h4>${elegidos(p.catalogo, p.borrador.criteria, true)}</section>
        <section class="pr-col" data-col="free"><h4 class="pr-sec-h">Criterios disponibles</h4><ul class="pr-chips" data-free>${disponibles(p.catalogo, p.borrador).map((criterio) => ficha(p.catalogo, criterio.id, null, true)).join('')}</ul></section>
      </div>
      ${pieDelEditor(p, hayCambios(p.actual, p.borrador))}`;

const vistaDe = (p) => {
  if (p.borrador.id === DE_CODIGO) return deCodigo;
  return p.actual?.kind ? deReparto : editable;
};

export const pantallaHtml = (p) => `<div class="pr-layout">
        <aside class="pr-list"><div class="pr-items">${listaHtml(p)}</div><button type="button" class="pr-new" data-new>+ Nueva regla</button></aside>
        <div class="pr-edit">${vistaDe(p)(p)}</div>
      </div>`;

export const sinCargarHtml = (motivo) => `<p class="pr-empty">No se pudieron cargar las reglas: ${esc(motivo)}</p>`;
