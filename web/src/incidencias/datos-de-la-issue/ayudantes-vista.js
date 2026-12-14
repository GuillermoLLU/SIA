import { esc } from '../../ui/html.js';
import { cuando, cuandoIso, hace } from '../compartido/ayudantes-fechas.js';
import { CRITICIDAD } from '../compartido/constantes.js';
import { estadoDe } from './ayudantes-reglas.js';
import { FLECHA } from './constantes-iconos.js';

const estadoHtml = (i) => {
  const e = estadoDe(i);
  return `<div class="k-status"><span>Estado</span><b>${esc(e.nombre)}</b><small>${e.espera ? `${esc(e.espera)} · ` : 'desde el '}${cuando(e.desde)}</small></div>`;
};

export const tarjetaHtml = (i, ahora) => `<section class="iss-card iss-keys" aria-label="Datos clave">
      <button type="button" class="iss-keys-toggle" data-keys-toggle aria-expanded="true" title="Plegar o desplegar los datos">
        <span class="iss-keys-title">Datos de la issue</span>
        <span class="iss-keys-sum"><span><i>Crit.</i><b class="k-sev ${esc(i.priority)}">${esc(CRITICIDAD[i.priority] || i.priority)}</b></span><span><i>Origen</i><b class="k-origin${i.sisu ? ' sisu' : ''}">${i.sisu ? 'SISU' : 'SGA'}</b></span><span><i>Centro</i><b class="iss-code">${esc(i.center || '—')}</b></span><span><i>Remedy</i><b>${esc(i.id)}</b></span></span>
        ${FLECHA}
      </button>
      <div class="iss-keys-fold"><div class="iss-keys-grid">
      ${estadoHtml(i)}
      <button type="button" class="k-sev k-sev-btn ${esc(i.priority)}" data-marca="cambiar-criticidad" title="Cambiar la criticidad"><span>Criticidad</span><b>${esc(CRITICIDAD[i.priority] || i.priority)}</b><small>${i.prio ? 'priorizada por negocio' : '&nbsp;'}</small></button>
      <div class="k-origin${i.sisu ? ' sisu' : ''}"><span>Origen</span><b>${i.sisu ? 'SISU' : 'SGA'}</b><small>&nbsp;</small></div>
      <div class="k-center"><span>Centro</span><b class="iss-code">${esc(i.center || '—')}</b><small>&nbsp;</small></div>
      <div class="k-link"><span>Remedy</span><b>${i.link ? `<a href="${esc(i.link)}" target="_blank" rel="noopener">Abrir ↗</a>` : '—'}</b><small>${esc(i.id)}</small></div>
      <div class="k-created"><span>Creada</span><b>${cuando(i.reported)}</b><small>hace ${hace(i.reported, ahora)}</small></div>
      <div class="k-claimed"><span>Asignada</span><b>${i.claimedBy?.at ? cuandoIso(i.claimedBy.at) : '—'}</b><small>${i.claimedBy ? `en SIA, ${esc(i.claimedBy.name)}` : 'nadie la ha cogido en SIA'}</small></div>
      <div class="k-open"><span>Abierta</span><b>${hace(i.reported, ahora)}</b><small>desde que se creó</small></div>
      <div class="k-moved"><span>Último movimiento</span><b>${i.modified ? `hace ${hace(i.modified, ahora)}` : '—'}</b><small>${cuando(i.modified)}</small></div>
      </div></div>
    </section>`;
