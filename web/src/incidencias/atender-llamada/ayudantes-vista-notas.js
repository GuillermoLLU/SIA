import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { cuandoFrenteA } from '../compartido/ayudantes-fechas.js';
import { etiquetaDe, llamadaDe, primeraFrase, tieneMas } from './ayudantes-notas.js';
import { DESPLEGAR, ICONO_DE } from '../compartido/constantes-iconos.js';
import { QUIEN_LA_VE } from '../compartido/constantes.js';
import { TELEFONO, TELEFONO_COLGADO } from './constantes-iconos.js';
import { SIN_RESPUESTA } from './constantes.js';

const avatar = (nombre) => `<span class="iss-avatar${nombre ? '' : ' unknown'}" aria-hidden="true">${esc(initials(nombre))}</span>`;
const quien = (nombre) => `<b>${esc(nombre || 'Alguien')}</b>`;
const quienLaVeHtml = (visibilidad) => (visibilidad ? `<span class="nt-vis">${ICONO_DE[visibilidad]}${QUIEN_LA_VE[visibilidad].nombre}</span>` : '');
const etiquetaHtml = (tag) => (tag ? `<span class="nt-tag" title="${esc(tag)}">${esc(etiquetaDe(tag))}</span>` : '');
const editadaHtml = (nota, ahora) => (nota.edited ? `<small>editada ${cuandoFrenteA(nota.edited, ahora)}</small>` : '');
const cabeceraHtml = (nota, ahora, etiqueta) => `<header><span class="iss-feed-did">${quien(nota.by)}${etiqueta}</span>${editadaHtml(nota, ahora)}<time>${cuandoFrenteA(nota.at, ahora)}</time></header>`;

const cajaAbiertaHtml = ({ delante = '', texto, visibilidad }) => `<div class="iss-feed-text nt-box" data-note-fold role="button" tabindex="0" aria-expanded="true">${quienLaVeHtml(visibilidad)}<div class="nt-text">${delante}${esc(texto)}</div><i class="nt-chev">${DESPLEGAR}</i></div>`;
const cajaPlegadaHtml = ({ delante = '', texto, visibilidad }) => `<div class="iss-feed-text nt-box nt-folded${tieneMas(texto) ? '' : ' nt-short'}" data-note-fold role="button" tabindex="0" aria-expanded="false">${delante}<span class="nt-first" data-marca="primera-frase">${esc(primeraFrase(texto))}</span>${quienLaVeHtml(visibilidad)}<i class="nt-chev">${DESPLEGAR}</i></div>`;

const contenidoDeLlamada = (llamada, visibilidad) => {
  const texto = llamada.dicho || (llamada.atendida ? '' : SIN_RESPUESTA);
  const delante = llamada.telefono ? `<span class="nt-phone">${esc(llamada.telefono)}</span>` : '';
  return delante || texto ? { delante, texto, visibilidad } : null;
};

const contenidoDe = (nota) => {
  const llamada = llamadaDe(nota);
  if (llamada) return contenidoDeLlamada(llamada, nota.visibility);
  return /\S/.test(nota.text) ? { texto: nota.text, visibilidad: nota.visibility } : null;
};

const llamadaHtml = (nota, llamada, claseAbierta, caja, ahora) => `<li class="iss-feed-item nt-ev nt-call ${llamada.atendida ? 'ok' : 'ko'}${claseAbierta}" data-note-key="${esc(nota.key)}"><span class="nt-ev-ic" aria-hidden="true">${llamada.atendida ? TELEFONO : TELEFONO_COLGADO}</span><div class="iss-feed-body">
      ${cabeceraHtml(nota, ahora, `<span class="nt-tag" title="${esc(etiquetaDe(nota.tag))}">${esc(nota.tag)}</span>`)}
      ${caja}
    </div></li>`;

const apunteHtml = (nota, claseAbierta, caja, ahora) => `<li class="iss-feed-item nt-item v-${esc(nota.visibility || 'none')}${claseAbierta}" data-note-key="${esc(nota.key)}">${avatar(nota.by)}<div class="iss-feed-body">
      ${cabeceraHtml(nota, ahora, etiquetaHtml(nota.tag))}
      ${caja}
    </div></li>`;

const elementoHtml = (nota, claseAbierta, caja, ahora) => {
  const llamada = llamadaDe(nota);
  return llamada ? llamadaHtml(nota, llamada, claseAbierta, caja, ahora) : apunteHtml(nota, claseAbierta, caja, ahora);
};

export const notaPlegadaHtml = (nota, ahora) => {
  const contenido = contenidoDe(nota);
  return elementoHtml(nota, '', contenido ? cajaPlegadaHtml(contenido) : '', ahora);
};

export const notaAbiertaHtml = (nota, ahora) => {
  const contenido = contenidoDe(nota);
  return elementoHtml(nota, ' open', contenido ? cajaAbiertaHtml(contenido) : '', ahora);
};

export const recientesHtml = (recientes, ahora) => recientes.map((nota) => notaPlegadaHtml(nota, ahora)).join('');
