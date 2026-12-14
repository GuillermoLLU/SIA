import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { cuando, hace, quietud } from '../compartido/ayudantes-fechas.js';
import { cifrasDe, escaladaA } from './ayudantes-reglas.js';
import { recientesHtml } from './ayudantes-vista-notas.js';
import { TELEFONO } from './constantes-iconos.js';
import { ESTADO } from '../compartido/constantes.js';
import { CRITICIDADES, ENLACE_WEB, FALTA_EL_TELEFONO } from './constantes.js';

const numeroMarcado = (id, cifras) => {
  const en = id.lastIndexOf(cifras);
  return en < 0 ? esc(id) : `${esc(id.slice(0, en))}<u>${esc(cifras)}</u>${esc(id.slice(en + cifras.length))}`;
};

const resultadoHtml = (r, k, activo, cifras) => `<button type="button" class="inc-hit" role="option" aria-selected="${k === activo}" data-incoming-open="${esc(r.id)}">
      <b class="inc-id">${numeroMarcado(r.id, cifras)}</b><span class="inc-t">${esc(r.text)}</span>
      <small>Centro ${esc(r.center || '—')} · ${esc(ESTADO[r.status] || r.status)} · ${r.holder ? esc(r.holder) : 'sin coger en SIA'}</small>
    </button>`;

export const resultadosHtml = (resultados, q, activo) => {
  const cifras = cifrasDe(q);
  if (!resultados.length) return `<p class="inc-none" data-marca="ninguna-incidencia">Ninguna incidencia con «${esc(cifras)}» en la foto.</p>`;
  return resultados.map((r, k) => resultadoHtml(r, k, activo, cifras)).join('');
};

const datoHtml = (etiqueta, valor, clase = '') => `<div class="${clase}"><dt>${etiqueta}</dt><dd>${valor}</dd></div>`;

const quienLaLleva = (i) => {
  if (i.claimedBy) return `${esc(i.claimedBy.name)} <small>en SIA</small>`;
  return i.assignee ? `${esc(i.assignee)} <small>en Remedy</small>` : 'Nadie';
};

const enlaceHtml = (i) => (ENLACE_WEB.test(i.link) ? `<a href="${esc(i.link)}" target="_blank" rel="noopener" title="Abrir en Remedy">${esc(i.id)} ↗</a>` : `<span>${esc(i.id)}</span>`);

const criticidadHtml = (i) => `${pickerHtml({ id: 'inc-f-priority', name: 'priority', value: i.priority, placeholder: i.priority || '—', groups: CRITICIDADES })}${i.prio ? '<small>priorizada</small>' : ''}`;

const escaladaHtml = (i, ahora) => `<div class="inc-esc" data-marca="escalada-de-la-llamada"><span><b>${esc(escaladaA(i))}</b>${i.vendorTicket ? ` · <span class="iss-code">${esc(i.vendorTicket)}</span>` : ''}${i.modified ? ` <small>· ${quietud(i, ahora).texto} sin moverse</small>` : ''}</span><button type="button" class="lab-btn" data-marca="reclamar-en-la-llamada">Reclamar</button></div>`;

const fichaHtml = (i, ahora) => `<p class="inc-title">${esc(i.text)}</p>
      <dl class="inc-facts">
        ${datoHtml('Criticidad <em class="inc-sev-mark" data-marca="criticidad-cambiada" hidden>cambiada</em>', criticidadHtml(i), `k-sev inc-sev ${esc(i.priority || '')}`)}
        ${datoHtml('Origen', i.sisu ? 'SISU' : 'SGA', `k-origin${i.sisu ? ' sisu' : ''}`)}
        ${datoHtml('Centro', `<span class="iss-code">${esc(i.center || '—')}</span>`)}
        ${datoHtml('Estado', esc(ESTADO[i.status] || i.status || '—'))}
        ${datoHtml('La lleva', quienLaLleva(i))}
        ${datoHtml('Creada', `${esc(cuando(i.reported))} <small>hace ${hace(i.reported, ahora)}</small>`)}
      </dl>
      <h4 class="iss-sub">Lo que dice el centro</h4>
      <div class="iss-notes inc-said">${esc(i.notes || 'Sin descripción.')}</div>`;

const notasHtml = (recientes, total, ahora) => `<h4 class="iss-sub">Últimas notas <span class="iss-low">· ${recientes.length < total ? `${recientes.length} de ${total}` : total}</span></h4>
       ${recientes.length ? `<ol class="nt-list inc-recent" data-incoming-recent>${recientesHtml(recientes, ahora)}</ol>` : '<p class="inc-none">Todavía no hay notas.</p>'}`;

export const ventanaHtml = ({ issue: i, recientes, total, ahora }) => `<div class="iss-modal inc-modal" data-incoming-modal>
  <form class="iss-act-form inc-form" data-incoming-form novalidate>
    <header><h3><i class="inc-ic">${TELEFONO}</i>Llamada del centro</h3>${i.status === 'PENDING' ? escaladaHtml(i, ahora) : ''}${enlaceHtml(i)}</header>
    <div class="inc-body">
     <div class="inc-col">
      ${fichaHtml(i, ahora)}
     </div>
     <div class="inc-side">
      <div class="inc-col inc-notes">
       ${notasHtml(recientes, total, ahora)}
      </div>
      <div class="inc-call">
       <label class="iss-field" for="inc-f-phone"><span>Teléfono</span><input id="inc-f-phone" name="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="El número desde el que llaman" data-marca="telefono-del-centro" /></label>
       <label class="iss-field" for="inc-f-comment"><span>Lo que se habló</span><textarea id="inc-f-comment" name="comment" rows="4" placeholder="Qué pide el centro y qué le has dicho…" data-marca="lo-que-se-hablo"></textarea></label>
       <p class="iss-act-err" data-marca="error-de-la-llamada-del-centro" hidden></p>
       <footer><button type="button" class="lab-btn" data-incoming-cancel>Cancelar</button><span class="inc-falta" data-marca="falta-para-guardar">${FALTA_EL_TELEFONO}</span><span class="inc-unsaved" data-marca="cambios-sin-guardar" hidden>Cambios sin guardar</span><button type="submit" class="lab-btn primary" data-marca="guardar-la-llamada" disabled>Guardar llamada</button></footer>
      </div>
     </div>
    </div>
  </form>
</div>`;
