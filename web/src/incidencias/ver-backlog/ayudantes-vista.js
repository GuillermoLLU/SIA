import { pickerHtml } from '../../ui/picker.js';
import { esc } from '../../ui/html.js';
import { hace } from '../compartido/ayudantes-fechas.js';
import { RECARGAR } from '../compartido/constantes-iconos.js';
import { criticidadHtml, origenHtml } from '../compartido/ayudantes-piezas.js';
import { cuentas, deCuandoEs, estaFiltrando, filtrar } from './ayudantes-reglas.js';
import { ACTUALIZANDO, COLA_VACIA, NINGUNA, PLURAL, SEVERIDADES } from './constantes.js';

export const paginaHtml = (cuerpo, { buscador = '', barra = '' } = {}) => `<div class="bl-page" data-marca="backlog"><header class="bl-head">${buscador}${barra ? `<div class="bl-bar">${barra}</div>` : ''}</header>${cuerpo}</div>`;

const tarjetaHtml = (nombre, valor, { clave, valor: v, marcada, tipo }) =>
  `<button class="bl-tile ${tipo}" data-key="${clave}" data-value="${v}" aria-pressed="${marcada}"><span>${nombre}</span><b>${valor}</b></button>`;

export const filaHtml = (i, abierta, ahora) => `<button class="bl-row${i.id === abierta ? ' on' : ''}" data-id="${esc(i.id)}">
      <span class="bl-rank">${i.rank}</span>
      <span class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origenHtml(i)}${i.prio ? '<span class="iss-prio">Priorizada por negocio</span>' : ''}<span class="iss-when">hace ${hace(i.reported, ahora)}</span></span>
      <span class="iss-text">${esc(i.text)}</span>
    </button>`;

export const recargaHtml = (cargando, foto) => `${cargando ? ACTUALIZANDO : foto.date}${RECARGAR}`;

const tarjetasHtml = (c, filtro) => `<div class="bl-panel" data-marca="tarjetas-del-backlog">
        ${tarjetaHtml('SISU', c.sisu, { clave: 'origin', valor: 'sisu', marcada: filtro.origin.includes('sisu'), tipo: 'sisu' })}
        ${tarjetaHtml('SGA', c.sga, { clave: 'origin', valor: 'sga', marcada: filtro.origin.includes('sga'), tipo: 'sga' })}
        ${tarjetaHtml('Priorizadas', c.prio, { clave: 'prio', valor: '', marcada: filtro.prio, tipo: 'prio' })}
        ${SEVERIDADES.map((s) => tarjetaHtml(PLURAL[s], c.severity[s], { clave: 'severity', valor: s, marcada: filtro.severity.includes(s), tipo: s })).join('')}
      </div>`;

const listaHtml = (vistas, c, b) => (vistas.length
  ? `<div class="bl-list" data-marca="lista-del-backlog">${vistas.map((i) => filaHtml(i, b.lateral.abierta(), b.ahora)).join('')}</div>`
  : `<p class="bl-empty" data-marca="backlog-vacio">${c.total ? NINGUNA : COLA_VACIA}</p>`);

const barraHtml = (b, vistas, c) => `
        ${estaFiltrando(b.filtro) ? `<p class="bl-shown" data-marca="cuantas-se-ven"><b>${vistas.length}</b> de ${c.total} · <button class="bl-clear" data-key="all">Ver todas</button></p>` : ''}
        <div class="bl-order" title="Orden de la cola"><span>Ordenar por</span>${pickerHtml({ id: 'bl-rule', name: 'rule', value: b.datos.rule, inline: true, groups: [{ options: b.datos.rules.map((r) => ({ value: r.id, label: r.label })) }] })}</div>
        <button type="button" class="iss-date bl-reload${deCuandoEs(b.datos.taken, b.ahora).stale ? ' stale' : ''}" data-reload title="Datos de Remedy: pulsa para actualizar el backlog"${b.cargando ? ' disabled' : ''}>${recargaHtml(b.cargando, deCuandoEs(b.datos.taken, b.ahora))}</button>`;

export const backlogHtml = (b) => {
  const c = cuentas(b.datos.issues, b.filtro);
  const vistas = filtrar(b.datos.issues, b.filtro);
  return paginaHtml(`
      ${tarjetasHtml(c, b.filtro)}
      <div class="bl-main">
        ${listaHtml(vistas, c, b)}
        ${b.lateral.abierta() ? `<aside class="bl-side" data-side aria-label="Detalle de la incidencia">${b.lateral.html(b.ahora)}</aside>` : ''}
      </div>`, {
    buscador: `<label class="bl-search"><input type="search" data-q placeholder="Buscar una incidencia, un centro o un texto" value="${esc(b.filtro.q)}" aria-label="Buscar en el backlog"></label>`,
    barra: barraHtml(b, vistas, c),
  });
};
