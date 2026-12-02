import { esc } from '../../ui/html.js';
import { MARKDOWN } from '../compartido/markdown.js';
import { esImagen, resumenDe, sinTurno, urlDe } from './ayudantes-reglas.js';

const imagenHtml = (nombre, url) => `<a class="cv-file img" data-marca="imagen-enviada" href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${esc(nombre)}" loading="lazy"></a>`;

const ficheroHtml = (nombre, url) => `<a class="cv-file" data-marca="fichero-enviado" href="${url}" target="_blank" rel="noopener">${esc(sinTurno(nombre))}</a>`;

const adjuntosHtml = (adjuntos, apiBase) => (adjuntos.length ? `<div class="cv-files">${adjuntos.map((nombre) => (esImagen(nombre) ? imagenHtml : ficheroHtml)(nombre, esc(urlDe(apiBase, nombre)))).join('')}</div>` : '');

const mioHtml = ({ texto, adjuntos, local }, apiBase) => `<div class="cv-user${local ? ' pending' : ''}" data-marca="${local ? 'mensaje-sin-eco' : 'mensaje-mio'}"><div class="cv-bubble">${adjuntosHtml(adjuntos, apiBase)}${texto ? `<div class="cv-said">${esc(texto)}</div>` : ''}</div></div>`;

const textoHtml = ({ texto }) => `<div class="cv-text cv-md" data-marca="mensaje-de-copilot">${MARKDOWN.parse(texto)}</div>`;

const herramientaHtml = ({ resumen, detalle, resultado, fallo, hecha }) => `<details class="cv-tool${fallo ? ' error' : ''}" data-marca="herramienta">
  <summary data-marca="desplegar-herramienta"><span class="cv-state" data-done="${hecha}"></span><span class="cv-sum">${esc(resumen)}</span></summary>
  <pre class="cv-detail">${esc(detalle)}</pre>${resultado ? `<pre class="cv-result" data-marca="resultado-de-la-herramienta">${esc(resultado)}</pre>` : ''}
</details>`;

const variasHtml = (herramientas) => `<details class="cv-tools group" data-marca="varias-herramientas"><summary data-marca="desplegar-varias"><span class="cv-state" data-done="${herramientas.every(({ hecha }) => hecha)}"></span><span class="cv-sum">${esc(resumenDe(herramientas))}</span></summary>${herramientas.map(herramientaHtml).join('')}</details>`;

const herramientasHtml = ({ herramientas }) => (herramientas.length === 1 ? `<div class="cv-tools">${herramientaHtml(herramientas[0])}</div>` : variasHtml(herramientas));

export const filaHtml = ({ apiBase, tarjetas }, fila) => {
  if (fila.tipo === 'mio') return mioHtml(fila, apiBase);
  if (fila.tipo === 'texto') return textoHtml(fila);
  return fila.tipo === 'herramientas' ? herramientasHtml(fila) : tarjetas[fila.tipo].html(fila);
};
