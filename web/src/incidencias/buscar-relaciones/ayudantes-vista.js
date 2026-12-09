import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { BACK_ARROW } from '../../ui/wizard.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { CRITICIDAD, ESTADO } from '../compartido/constantes.js';
import { cuandoDe, elegidasTexto, familiaDe, filtrosTexto, mismosFiltros, papelEn } from './ayudantes-reglas.js';
import { ANTECEDENTES, CAMPOS, HECHAS, PAPEL, PASOS, PERIODO, ULTIMAS_NOTAS } from './constantes.js';

const TODOS = '';

// Los filtros («Todos»: sin filtro), las palabras clave, en los antecedentes el periodo, y volver a los del método
const filtrosHtml = (r, paso) => `<div class="rel-filtros">
      <div class="iss-field"><span>Centro</span>${pickerHtml({ id: 'rel-centro', name: CAMPOS.centro, value: r.filters.center,
        groups: [{ options: [{ value: TODOS, label: 'Todos los centros' }, ...r.options.center.map((c) => ({ value: c.code, label: c.name, hint: c.code }))] }] })}</div>
      <div class="iss-field"><span>Módulo</span>${pickerHtml({ id: 'rel-modulo', name: CAMPOS.modulo, value: r.filters.module,
        groups: [{ options: [{ value: TODOS, label: 'Todos los módulos' }, ...r.options.module.map((m) => ({ value: m, label: m }))] }] })}</div>
      ${paso === ANTECEDENTES ? `<div class="iss-field"><span>Periodo</span>${pickerHtml({ id: 'rel-periodo', name: CAMPOS.periodo, value: String(r.days),
        groups: [{ options: r.periods.map((d) => ({ value: String(d), label: PERIODO[d] })) }] })}</div>` : ''}
      <label class="iss-field rel-palabras"><span>Palabra clave</span><input type="search" name="${CAMPOS.palabras}" value="${esc(r.filters.q || '')}" placeholder="En el resumen o en lo que dice el centro" autocomplete="off" spellcheck="false" /></label>
      ${mismosFiltros(r.filters, r.method) ? '<small class="rel-del-metodo">Los del método</small>' : '<button type="button" class="rel-enlace" data-rel-reset data-marca="los-del-metodo">Volver a los del método</button>'}
    </div>`;

// Una incidencia que cumple los filtros: se marca entera; la de su misma familia, apagada
const tarjetaHtml = (c, marcada) => {
  const porque = [CRITICIDAD[c.priority] || c.priority, familiaDe(c), c.inFamily ? 'Ya relacionada con esta' : ''].filter(Boolean);
  return `<div class="rel-tarjeta${c.inFamily ? ' apagada' : ''}" data-marca="candidata">
      <label class="rel-marcar">
        <input type="checkbox" class="rel-oculto" name="${CAMPOS.elegida}" value="${esc(c.id)}"${marcada ? ' checked' : ''}${c.inFamily ? ' disabled' : ''} />
        <span><b class="iss-code">${esc(c.id)}</b> · ${esc(c.centerName || c.center || '—')}${c.module ? ` · ${esc(c.module)}` : ''}</span>
        <small>${esc(c.text)} · ${cuandoDe(c)}</small>
      </label>
      <span class="rel-porque"><small>${porque.map(esc).join(' · ')}</small><button type="button" class="rel-enlace" data-rel-detail="${esc(c.id)}">Ver detalle</button></span>
    </div>`;
};

// En los antecedentes, los que ya tiene su grupo: se registran tal cual
const delGrupoHtml = (grupo) => (grupo?.found.length ? `<div class="rel-del-grupo" data-marca="los-del-grupo">
      <p>Su grupo (el de <b class="iss-code">${esc(grupo.parent)}</b>) ya tiene ${grupo.found.length === 1 ? 'un antecedente' : `${grupo.found.length} antecedentes`}: ${grupo.found.map((c) => `<b class="iss-code">${esc(c.id)}</b> (${cuandoDe(c)})`).join(', ')}.</p>
      <button type="button" class="lab-btn primary" data-rel-register>Registrar los del grupo</button>
    </div>` : '');

// el botón de la nota sin relacionar: «Sin antecedentes» o, en una aún sin relacionar, «Sin recurrencia»
const sinNadaHtml = (paso, r) => {
  if (paso === ANTECEDENTES) return '<button type="button" class="lab-btn" data-rel-none data-marca="sin-nada" title="Deja la nota [ANTECEDENTES] de que no los hay en este periodo">Sin antecedentes</button>';
  return r.parent || r.children.length ? '' : `<button type="button" class="lab-btn" data-rel-none data-marca="sin-nada" title="${esc(r.note)}">Sin recurrencia</button>`;
};

// Confirmar el plan antes de relacionar: en un grupo nuevo, elegir la padre; al unirse, el grupo
const lineaHtml = (m, issue, plan) => `<span><b class="iss-code">${esc(m.id)}</b>${m.id === issue.id ? ' · esta' : ''} · ${esc(m.centerName || m.center || '—')}</span>
        <small>${esc(m.text)} · ${cuandoDe(m)}</small>
        <span class="rel-porque"><small>${esc(CRITICIDAD[m.priority] || m.priority || '—')}${m.id === plan.defaultParent && plan.kind === 'new' ? ' · la de mayor prioridad y más antigua' : ''}</small></span>`;
const miembrosHtml = (issue, plan, ocupada) => (plan.kind === 'new'
  ? plan.members.map((m) => `<label class="rel-tarjeta" data-marca="miembro"><input type="radio" class="rel-oculto" name="${CAMPOS.padre}" value="${esc(m.id)}"${m.id === plan.parent ? ' checked' : ''}${ocupada ? ' disabled' : ''} />${lineaHtml(m, issue, plan)}</label>`).join('')
  : plan.members.map((m) => `<div class="rel-tarjeta rel-${papelEn(plan, m.id)}" data-marca="miembro"><span class="rel-papel">${PAPEL[papelEn(plan, m.id)]}</span>${lineaHtml(m, issue, plan)}</div>`).join(''));

export const confirmarHtml = ({ paso, issue, plan, ocupada, error }) => `<header class="rel-cabeza-detalle">
      <button type="button" class="lab-btn" data-rel-confirm-back${ocupada ? ' disabled' : ''}>${BACK_ARROW}Volver al listado</button>
      <h3>${PASOS[paso].confirmar}</h3>
      <b class="iss-code">${esc(issue.id)}</b>
    </header>
    <section class="rel-seccion"><h4>${plan.kind === 'new' ? 'Grupo nuevo' : `Unirse al grupo de ${esc(plan.parent)}`}</h4>
      <p>${plan.kind === 'new'
        ? 'Ninguna tiene relaciones en Remedy: se crea un grupo. La padre es, por defecto, la de mayor prioridad y, de esas, la más antigua; elige otra si hace falta.'
        : `Alguna ya es del grupo de <b class="iss-code">${esc(plan.parent)}</b> en Remedy: las demás se unen a él como hijas.`}</p></section>
    <section class="rel-seccion"><h4>${plan.kind === 'new' ? 'Elige la padre' : 'El grupo'}</h4><div class="rel-miembros">${miembrosHtml(issue, plan, ocupada)}</div></section>
    <section class="rel-seccion"><h4>En Remedy</h4><p data-marca="en-remedy">${plan.links.map(([hija, padre]) => `<b class="iss-code">${esc(hija)}</b> → hija de <b class="iss-code">${esc(padre)}</b>`).join('<br>')}</p>
      <p><small>Nota [${PASOS[paso].etiqueta}] en ${esc(issue.id)}</small>${esc(plan.note)}</p></section>
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer class="rel-pie-confirmar"><button type="button" class="lab-btn primary" data-rel-confirm data-marca="confirmar"${ocupada ? ' disabled' : ''}>${ocupada ? 'Relacionando…' : 'Confirmar y relacionar'}</button></footer>`;

// La ventana: el paso, la issue, lo buscado, las elegidas (también las que estos filtros no enseñan), si está ocupada,
// el último rechazo y el plan por confirmar, que tapa la lista
export const ventanaHtml = ({ paso, issue, busqueda: r, elegidas, ocupada, error, plan }) => {
  const p = PASOS[paso];
  return `<form class="iss-act-form rel-ventana${plan ? ' detallando' : ''}" data-rel-form data-step="${paso}" data-marca="formulario-de-relaciones" novalidate>
    <header class="rel-cabeza"><h3>${p.titulo}</h3><span class="rel-paso">Paso ${p.numero} de 2 · ${p.nombre}</span><span class="iss-code">${esc(issue.id)}</span></header>
    <section class="rel-buscar">
      ${paso === ANTECEDENTES ? delGrupoHtml(r.group) : ''}
      <p class="rel-titulo"><b>${p.lista}</b><small> ${r.candidates.length} · ${esc(filtrosTexto(r.filters, r.options))}${paso === ANTECEDENTES ? ` · ${esc(PERIODO[r.days].toLowerCase())}` : ''} · ${issue.sisu ? 'SISU' : 'SGA'}</small></p>
      ${filtrosHtml(r, paso)}
      <div class="rel-lista" data-marca="candidatas">
        ${r.candidates.length ? r.candidates.map((c) => tarjetaHtml(c, elegidas.has(c.id))).join('')
          : `<p class="rel-ninguna">${p.ninguna} ${mismosFiltros(r.filters, r.method) ? 'del mismo problema' : 'con estos filtros'}</p>`}
      </div>
    </section>
    <p class="iss-act-err" data-marca="error-de-relaciones"${error ? '' : ' hidden'}>${esc(error)}</p>
    <footer>
      <small class="rel-elegidas">${esc(elegidasTexto(elegidas))}</small>
      ${sinNadaHtml(paso, r)}
      <button type="button" class="lab-btn" data-act-cancel>Cancelar</button>
      <button type="submit" class="lab-btn primary" data-marca="relacionar"${ocupada || !elegidas.size ? ' disabled' : ''}>${ocupada && !plan ? 'Mirando sus relaciones…' : 'Relacionar'}</button>
    </footer>
    <section class="rel-detalle" data-rel-detail-box hidden></section>
    ${plan ? `<section class="rel-detalle" data-marca="confirmacion">${confirmarHtml({ paso, issue, plan, ocupada, error })}</section>` : ''}
  </form>`;
};

// El detalle de una incidencia de la lista: ocupa la ventana, con «Volver al listado». i: la del bridge; tarjeta: la
// suya, con el nombre de su centro y su módulo
const dato = (etiqueta, valor) => `<div><dt>${etiqueta}</dt><dd>${valor}</dd></div>`;
const familiaDelDetalle = (i) => {
  if (i.parent) return `Es recurrencia de <b class="iss-code">${esc(i.parent)}</b>.`;
  return i.children?.length ? `Es la padre de ${i.children.map((c) => `<b class="iss-code">${esc(c)}</b>`).join(', ')}.` : 'Sin relacionar en Remedy.';
};
export const detalleHtml = (i, tarjeta) => {
  const notas = i.worklog.slice(-ULTIMAS_NOTAS).reverse();
  const hecha = HECHAS.has(i.status);
  return `<header class="rel-cabeza-detalle">
      <button type="button" class="lab-btn" data-rel-detail-back>${BACK_ARROW}Volver al listado</button>
      <h3>${esc(i.text)}</h3>
      <b class="iss-code">${esc(i.id)}</b>
    </header>
    <dl class="rel-datos">
      ${dato('Estado', esc(ESTADO[i.status] || i.status))}
      ${dato('Criticidad', esc(CRITICIDAD[i.priority] || i.priority))}
      ${dato('Centro', esc(tarjeta.centerName || i.center || '—'))}
      ${dato('Módulo', esc(tarjeta.module || '—'))}
      ${dato('Responsable', esc(i.assignee || 'Nadie en Remedy'))}
      ${dato(hecha ? 'Resuelta' : 'Abierta', esc(cuando(hecha ? i.resolved : i.reported)))}
    </dl>
    <section class="rel-seccion"><h4>Lo que dice el centro</h4><p>${esc(i.notes || 'Sin descripción.')}</p></section>
    ${i.resolution ? `<section class="rel-seccion"><h4>Cómo se resolvió</h4><p>${esc(i.resolution)}</p></section>` : ''}
    <section class="rel-seccion"><h4>Categoría operacional</h4><p>${esc(i.categorization?.operational || '—')}</p></section>
    <section class="rel-seccion"><h4>Recurrencia en Remedy</h4><p>${familiaDelDetalle(i)}</p></section>
    <section class="rel-seccion"><h4>Últimas notas de Remedy</h4>${notas.length
      ? notas.map((n) => `<p><small>${esc(n.who)} · ${cuando(n.at)}</small>${esc(n.text)}</p>`).join('')
      : '<p class="rel-ninguna">Sin notas.</p>'}</section>`;
};
