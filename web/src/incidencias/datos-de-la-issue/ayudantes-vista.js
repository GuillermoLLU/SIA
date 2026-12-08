import { esc } from '../../ui/html.js';
import { significadoDe } from '../compartido/ayudantes-categorizacion.js';
import { cuando, hace } from '../compartido/ayudantes-fechas.js';
import { CRITICIDAD } from '../compartido/constantes.js';
import { estadoDe } from './ayudantes-reglas.js';
import { FLECHA } from './constantes-iconos.js';

const estadoHtml = (i) => {
  const e = estadoDe(i);
  return `<div class="k-status"><span>Estado</span><b>${esc(e.nombre)}</b><small>${e.espera ? `${esc(e.espera)} · ` : 'desde el '}${cuando(e.desde)}</small></div>`;
};

// La categorización del ticket: la operacional, con lo que significa al pasar el ratón, y su producto debajo
const categorizacionHtml = (i) => {
  const { operational: operacional = '', productName: producto = '' } = i.categorization ?? {};
  const pista = operacional && significadoDe(operacional)?.pista;
  return `<div class="k-category"><span>Categorización</span><b${operacional ? ` title="${esc(pista ? `${operacional}: ${pista}` : operacional)}"` : ''}>${esc(operacional || 'Sin categorizar')}</b><small${producto ? ` title="${esc(producto)}"` : ''}>${producto ? esc(producto) : '&nbsp;'}</small></div>`;
};

// El ticket de proveedor, tal cual está en Remedy (puede llevar varios y prefijos como «ITD:»): en una línea, entero al
// pasar el ratón
const proveedorHtml = (i) => `<div class="k-vendor"><span>Ticket de proveedor</span><b class="iss-code"${i.vendorTicket ? ` title="${esc(i.vendorTicket)}"` : ''}>${esc(i.vendorTicket || '—')}</b><small>${i.vendorTicket ? '&nbsp;' : 'sin ticket'}</small></div>`;

export const tarjetaHtml = (i, ahora) => `<section class="iss-card iss-keys" aria-label="Datos clave">
      <button type="button" class="iss-keys-toggle" data-keys-toggle aria-expanded="true" title="Plegar o desplegar los datos">
        <span class="iss-keys-title">Datos de la issue</span>
        <span class="iss-keys-sum"><span><i>Crit.</i><b class="k-sev ${esc(i.priority)}">${esc(CRITICIDAD[i.priority] || i.priority)}</b></span><span><i>Origen</i><b class="k-origin${i.sisu ? ' sisu' : ''}">${i.sisu ? 'SISU' : 'SGA'}</b></span><span><i>Centro</i><b class="iss-code">${esc(i.center || '—')}</b></span><span><i>Remedy</i><b>${esc(i.id)}</b></span></span>
        ${FLECHA}
      </button>
      <div class="iss-keys-fold"><div class="iss-keys-grid">
      ${estadoHtml(i)}
      <div class="k-sev ${esc(i.priority)}"><span>Criticidad</span><b>${esc(CRITICIDAD[i.priority] || i.priority)}</b><small>${i.prio ? 'priorizada por negocio' : '&nbsp;'}</small></div>
      <div class="k-origin${i.sisu ? ' sisu' : ''}"><span>Origen</span><b>${i.sisu ? 'SISU' : 'SGA'}</b><small>&nbsp;</small></div>
      <div class="k-center"><span>Centro</span><b class="iss-code">${esc(i.center || '—')}</b><small>&nbsp;</small></div>
      <div class="k-link"><span>Remedy</span><b>${i.link ? `<a href="${esc(i.link)}" target="_blank" rel="noopener">Abrir ↗</a>` : '—'}</b><small>${esc(i.id)}</small></div>
      <div class="k-created"><span>Creada</span><b>${cuando(i.reported)}</b><small>hace ${hace(i.reported, ahora)}</small></div>
      ${categorizacionHtml(i)}
      ${proveedorHtml(i)}
      <div class="k-open"><span>Abierta</span><b>${hace(i.reported, ahora)}</b><small>desde que se creó</small></div>
      <div class="k-moved"><span>Último movimiento</span><b>${i.modified ? `hace ${hace(i.modified, ahora)}` : '—'}</b><small>${cuando(i.modified)}</small></div>
      </div></div>
    </section>`;
