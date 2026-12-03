import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { cuandoFrenteA } from './ayudantes-fechas.js';
import { etiquetaDe, llamadaDe, primeraFrase, tieneMas } from './ayudantes-notas.js';
import { DESPLEGAR, QUIEN_LA_VE, TELEFONO, TELEFONO_COLGADO } from './constantes-iconos.js';
import { SIN_RESPUESTA, VISIBILIDADES } from './constantes.js';

const avatar = (nombre) => `<span class="iss-avatar${nombre ? '' : ' unknown'}" aria-hidden="true">${esc(initials(nombre))}</span>`;
const quien = (nombre) => `<b>${esc(nombre || 'Alguien')}</b>`;
const quienLaVeHtml = (visibilidad) => (visibilidad ? `<span class="nt-vis">${QUIEN_LA_VE[visibilidad]}${VISIBILIDADES[visibilidad]}</span>` : '');
const etiquetaHtml = (tag) => (tag ? `<span class="nt-tag" title="${esc(tag)}">${esc(etiquetaDe(tag))}</span>` : '');
const editadaHtml = (nota, ahora) => (nota.edited ? `<small>editada ${cuandoFrenteA(nota.edited, ahora)}</small>` : '');
const cabeceraHtml = (nota, ahora, etiqueta) => `<header><span class="iss-feed-did">${quien(nota.by)}${etiqueta}</span>${editadaHtml(nota, ahora)}<time>${cuandoFrenteA(nota.at, ahora)}</time></header>`;

const cajaAbiertaHtml = ({ delante = '', texto, visibilidad }) => `<div class="iss-feed-text nt-box" data-note-fold role="button" tabindex="0" aria-expanded="true">${quienLaVeHtml(visibilidad)}<div class="nt-text">${delante}${esc(texto)}</div><i class="nt-chev">${DESPLEGAR}</i></div>`;
const cajaPlegadaHtml = ({ delante = '', texto, visibilidad }) => `<div class="iss-feed-text nt-box nt-folded${tieneMas(texto) ? '' : ' nt-short'}" data-note-fold role="button" tabindex="0" aria-expanded="false">${delante}<span class="nt-first">${esc(primeraFrase(texto))}</span>${quienLaVeHtml(visibilidad)}<i class="nt-chev">${DESPLEGAR}</i></div>`;

const cajaDeLlamadaHtml = (llamada, visibilidad, abierta) => {
  const texto = llamada.dicho || (llamada.atendida ? '' : SIN_RESPUESTA);
  const delante = llamada.telefono ? `<span class="nt-phone">${esc(llamada.telefono)}</span>` : '';
  return delante || texto ? (abierta ? cajaAbiertaHtml : cajaPlegadaHtml)({ delante, texto, visibilidad }) : '';
};

const llamadaHtml = (nota, llamada, abierta, ahora) => `<li class="iss-feed-item nt-ev nt-call ${llamada.atendida ? 'ok' : 'ko'}${abierta ? ' open' : ''}" data-note-key="${esc(nota.key)}"><span class="nt-ev-ic" aria-hidden="true">${llamada.atendida ? TELEFONO : TELEFONO_COLGADO}</span><div class="iss-feed-body">
      ${cabeceraHtml(nota, ahora, `<span class="nt-tag" title="${esc(etiquetaDe(nota.tag))}">${esc(nota.tag)}</span>`)}
      ${cajaDeLlamadaHtml(llamada, nota.visibility, abierta)}
    </div></li>`;

export const notaHtml = (nota, abierta, ahora) => {
  const llamada = llamadaDe(nota);
  if (llamada) return llamadaHtml(nota, llamada, abierta, ahora);
  return `<li class="iss-feed-item nt-item v-${esc(nota.visibility || 'none')}${abierta ? ' open' : ''}" data-note-key="${esc(nota.key)}">${avatar(nota.by)}<div class="iss-feed-body">
      ${cabeceraHtml(nota, ahora, etiquetaHtml(nota.tag))}
      ${/\S/.test(nota.text) ? (abierta ? cajaAbiertaHtml : cajaPlegadaHtml)({ texto: nota.text, visibilidad: nota.visibility }) : ''}
    </div></li>`;
};

export const recientesHtml = (recientes, abiertas, ahora) => recientes.map((nota) => notaHtml(nota, abiertas.has(nota.key), ahora)).join('');
