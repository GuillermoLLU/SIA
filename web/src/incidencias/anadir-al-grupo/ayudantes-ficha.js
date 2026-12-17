import { esc } from '../../ui/html.js';
import { CRITICIDAD, ESTADO } from '../compartido/constantes.js';
import { detalleHtml } from './ayudantes-detalle.js';
import { hijasEnTexto } from './ayudantes-reglas.js';

export const fichaHtml = (c, nombre) => `<div class="iss-grp-item">
      <label class="iss-grp-pick">
        <input type="checkbox" name="${nombre}" value="${esc(c.id)}" data-candidata="${esc(c.id)}">
        <span class="iss-grp-ficha">
          <span class="iss-grp-head"><span class="iss-code">${esc(c.id)}</span><span>${esc(ESTADO[c.status] || c.status)} · ${esc(CRITICIDAD[c.priority] || c.priority)} · Centro ${esc(c.center || '—')}</span></span>
          <span class="iss-grp-text">${esc(c.text)}</span>
          <span class="iss-grp-meta">${hijasEnTexto(c.children)} · ${c.jira ? `Escalada en ${esc(c.jira)}` : 'Sin escalar'} · ${c.holder ? `La tiene ${esc(c.holder)}` : 'Sin coger en SIA'}</span>
        </span>
      </label>
      ${detalleHtml(c)}
    </div>`;
