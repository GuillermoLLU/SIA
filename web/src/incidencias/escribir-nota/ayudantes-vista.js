import { esc } from '../../ui/html.js';
import { DESPLEGAR, ICONO_DE } from '../compartido/constantes-iconos.js';
import { QUIEN_LA_VE } from '../compartido/constantes.js';
import { etiquetasDeLaBarra } from './ayudantes-reglas.js';
import { ENVIAR, ETIQUETA, QUITAR } from './constantes-iconos.js';
import { CRITICA, VISIBILIDADES } from './constantes.js';

export const elegidaHtml = (visibilidad) => `${ICONO_DE[visibilidad]}<span>${QUIEN_LA_VE[visibilidad].nombre}</span><i class="nt-pick-chev">${DESPLEGAR}</i>`;

const opcionDeVisibilidadHtml = (v) => `<button type="button" role="menuitemradio" data-set-vis="${v}" aria-checked="${v === 'internal'}">${ICONO_DE[v]}<b>${QUIEN_LA_VE[v].nombre}</b><small>${QUIEN_LA_VE[v].para}</small></button>`;

const opcionDeEtiquetaHtml = (t) => `<button type="button" role="menuitemradio" data-set-tag="${t.code}" aria-checked="false"><span>${esc(t.label)}</span><code>${t.code}</code></button>`;

export const barraHtml = (issue) => `<form class="nt-form" data-note-form data-issue="${esc(issue.id)}" data-visibility="internal" data-tag="" novalidate>
    <p class="nt-public" data-public-hint hidden>${ICONO_DE.public}La verá el centro cuando SIA envíe por SIGLO; de momento se guarda en SIA como pública.</p>
    <p class="nt-err" data-marca="error-de-la-nota" hidden></p>
    <div class="nt-menu" data-vis-menu role="menu" hidden>${VISIBILIDADES.map(opcionDeVisibilidadHtml).join('')}</div>
    <div class="nt-menu nt-tags" data-tag-menu role="menu" hidden>${etiquetasDeLaBarra(issue.priority === CRITICA).map(opcionDeEtiquetaHtml).join('')}</div>
    <div class="nt-bar">
      <button type="button" class="nt-pick" data-vis-pick aria-haspopup="menu" aria-expanded="false" title="Quién la verá">${elegidaHtml('internal')}</button>
      <span class="nt-chip" data-tag-chip hidden><span data-tag-name></span><button type="button" data-tag-clear aria-label="Quitar la etiqueta" title="Quitar la etiqueta">${QUITAR}</button></span>
      <textarea name="note" rows="1" placeholder="Escribe una nota…" aria-label="Nota" data-marca="la-nota"></textarea>
      <button type="button" class="nt-tagbtn" data-tag-pick aria-haspopup="menu" aria-expanded="false" aria-label="Etiqueta" title="Etiqueta">${ETIQUETA}</button>
      <button type="submit" class="iss-send" aria-label="Enviar" title="Enviar (Intro)" data-marca="enviar-la-nota">${ENVIAR}</button>
    </div>
  </form>`;
