import { esc } from '../../ui/html.js';
import { CRITICIDAD, ESTADO } from '../compartido/constantes.js';
import { hijasEnTexto } from './ayudantes-reglas.js';

export const fichaHtml = (c, tipo, nombre) => `<label class="iss-rec-item">
        <input type="${tipo}" name="${nombre}" value="${esc(c.id)}" data-candidata="${esc(c.id)}">
        <span class="iss-rec-body">
          <span class="iss-rec-head"><span class="iss-code">${esc(c.id)}</span><span>${esc(ESTADO[c.status] || c.status)} · ${esc(CRITICIDAD[c.priority] || c.priority)} · Centro ${esc(c.center || '—')}</span></span>
          <span class="iss-rec-text">${esc(c.text)}</span>
          <span class="iss-rec-meta">${hijasEnTexto(c.children)} · ${c.jira ? `Escalada en ${esc(c.jira)}` : 'Sin escalar'} · ${c.holder ? `La tiene ${esc(c.holder)}` : 'Sin coger en SIA'}</span>
        </span>
      </label>`;
