import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { DESPLEGAR, ICONO_DE } from '../compartido/constantes-iconos.js';
import { QUIEN_LA_VE } from '../compartido/constantes.js';
import { cuandoFrenteA } from './ayudantes-fechas.js';
import { etiquetaDe, llamadaDe, primeraFrase, puedeEditar, tieneMas } from './ayudantes-notas.js';
import { ICONO_DEL_MOVIMIENTO, TELEFONO, TELEFONO_COLGADO } from './constantes-iconos.js';
import { MOTIVO, MOVIMIENTOS_FUERTES, SIN_RESPUESTA } from './constantes.js';

const avatar = (nombre) => `<span class="iss-avatar${nombre ? '' : ' unknown'}" aria-hidden="true">${esc(initials(nombre))}</span>`;
const quien = (nombre) => `<b>${esc(nombre || 'Alguien')}</b>`;
const quienLaVeHtml = (visibilidad) => (visibilidad ? `<span class="nt-vis">${ICONO_DE[visibilidad]}${QUIEN_LA_VE[visibilidad].nombre}</span>` : '');
const etiquetaHtml = (tag) => (tag ? `<span class="nt-tag" title="${esc(tag)}">${esc(etiquetaDe(tag))}</span>` : '');
const tituloHtml = (titulo) => (titulo ? `<span class="iss-feed-label">${esc(titulo)}</span>` : '');
const editarHtml = (e, yoId, ahora) => `${puedeEditar(e, yoId, ahora) ? `<button type="button" class="iss-feed-edit" data-edit-note="${esc(e.key)}">Editar</button>` : ''}${e.edited ? `<small>editada ${cuandoFrenteA(e.edited, ahora)}</small>` : ''}`;

const arribaHtml = (titulo, visibilidad) => (titulo ? `<div class="nt-top">${tituloHtml(titulo)}${quienLaVeHtml(visibilidad)}</div>` : quienLaVeHtml(visibilidad));
const cajaAbiertaHtml = ({ titulo = '', delante = '', texto, visibilidad }) => `<div class="iss-feed-text nt-box" data-note-fold role="button" tabindex="0" aria-expanded="true">${arribaHtml(titulo, visibilidad)}<div class="nt-text">${delante}${esc(texto)}</div><i class="nt-chev">${DESPLEGAR}</i></div>`;
const cajaPlegadaHtml = ({ titulo = '', delante = '', texto, visibilidad }) => `<div class="iss-feed-text nt-box nt-folded${tieneMas(texto) ? '' : ' nt-short'}" data-note-fold role="button" tabindex="0" aria-expanded="false">${tituloHtml(titulo)}${delante}<span class="nt-first" data-marca="primera-frase">${esc(primeraFrase(texto))}</span>${quienLaVeHtml(visibilidad)}<i class="nt-chev">${DESPLEGAR}</i></div>`;

const fraseDe = (e) => {
  switch (e.type) {
    case 'claimed': return `${quien(e.by)} cogió la issue`;
    case 'released': return `${quien(e.by)} la devolvió a la cola`;
    case 'transferred': return `${quien(e.by)} la traspasó a ${quien(e.to)}`;
    case 'taken': return `${quien(e.by)} la pasó a su mesa${e.from ? ` · la tenía ${quien(e.from)}` : ''}`;
    case 'assigned': return `${quien(e.by)} se la asignó a ${quien(e.to)} desde el Backlog`;
    default: return esc(e.type);
  }
};

const contenidoDeLlamada = (llamada, visibilidad) => {
  const texto = llamada.dicho || (llamada.atendida ? '' : SIN_RESPUESTA);
  const delante = llamada.telefono ? `<span class="nt-phone">${esc(llamada.telefono)}</span>` : '';
  return delante || texto ? { delante, texto, visibilidad } : null;
};

const contenidoDe = (e) => {
  if (e.kind === 'move') return e.text ? { titulo: MOTIVO, texto: e.text, visibilidad: null } : null;
  const llamada = llamadaDe(e);
  if (llamada) return contenidoDeLlamada(llamada, e.visibility);
  return /\S/.test(e.text) ? { texto: e.text, visibilidad: e.visibility } : null;
};

const movimientoHtml = (e, claseAbierta, caja, ahora) => `<li class="iss-feed-item nt-ev${MOVIMIENTOS_FUERTES.includes(e.type) ? ' strong' : ''}${claseAbierta}" data-note-key="${esc(e.key)}"><span class="nt-ev-ic" aria-hidden="true">${ICONO_DEL_MOVIMIENTO[e.type] ?? ''}</span><div class="iss-feed-body">
      <header><span class="iss-feed-did">${fraseDe(e)}</span><time>${cuandoFrenteA(e.at, ahora)}</time></header>
      ${caja}
    </div></li>`;

const llamadaHtml = (e, llamada, claseAbierta, caja, yoId, ahora) => `<li class="iss-feed-item nt-ev nt-call ${llamada.atendida ? 'ok' : 'ko'}${claseAbierta}" data-note-key="${esc(e.key)}"><span class="nt-ev-ic" aria-hidden="true">${llamada.atendida ? TELEFONO : TELEFONO_COLGADO}</span><div class="iss-feed-body">
      <header><span class="iss-feed-did">${quien(e.by)}<span class="nt-tag" title="${esc(etiquetaDe(e.tag))}">${esc(e.tag)}</span></span>${editarHtml(e, yoId, ahora)}<time>${cuandoFrenteA(e.at, ahora)}</time></header>
      ${caja}
    </div></li>`;

const notaHtml = (e, claseAbierta, caja, yoId, ahora) => `<li class="iss-feed-item nt-item v-${esc(e.visibility || 'none')}${claseAbierta}" data-note-key="${esc(e.key)}">${avatar(e.by)}<div class="iss-feed-body">
      <header><span class="iss-feed-did">${quien(e.by)}${etiquetaHtml(e.tag)}</span>${editarHtml(e, yoId, ahora)}<time>${cuandoFrenteA(e.at, ahora)}</time></header>
      ${caja}
    </div></li>`;

const elementoHtml = (e, claseAbierta, caja, yoId, ahora) => {
  if (e.kind === 'move') return movimientoHtml(e, claseAbierta, caja, ahora);
  const llamada = llamadaDe(e);
  return llamada ? llamadaHtml(e, llamada, claseAbierta, caja, yoId, ahora) : notaHtml(e, claseAbierta, caja, yoId, ahora);
};

export const plegadaHtml = (e, yoId, ahora) => {
  const contenido = contenidoDe(e);
  return elementoHtml(e, '', contenido ? cajaPlegadaHtml(contenido) : '', yoId, ahora);
};

export const abiertaHtml = (e, yoId, ahora) => {
  const contenido = contenidoDe(e);
  return elementoHtml(e, ' open', contenido ? cajaAbiertaHtml(contenido) : '', yoId, ahora);
};
