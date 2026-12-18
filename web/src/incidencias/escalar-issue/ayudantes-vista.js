import { esc } from '../../ui/html.js';
import { loaderHtml } from '../../ui/loader.js';
import { valoresDeInicio } from './ayudantes-reglas.js';
import { calidadDe, corta, localCorta } from './ayudantes-textos.js';
import { ticketDe } from './ayudantes-tickets.js';
import { aHtml, coincidenciaHtml, destinosHtml, requisitosHtml } from './ayudantes-vista-pasos.js';
import { AVISO, BUSCAR, DESHACER, EXTERNO, FALTA, FICHERO, HECHO } from './constantes-iconos.js';
import { FEED, FLUJOS, PASOS, PLENO, SE_GUARDA_SOLO, ULTIMO } from './constantes.js';

export const medidorHtml = (texto, campo) => {
  const { level, pct, label } = calidadDe(texto, PLENO[campo]);
  return `<div class="rv-meter" data-meter="${campo}" data-level="${level}" aria-hidden="true"><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:${pct}%"></i></div><span>${label}</span></div>`;
};

export const marcaHecha = ({ at, who, text }, cambiada) => `<button type="button" class="rv-done${cambiada ? ' changed' : ''}" data-restore-note data-original="${esc(text)}"${cambiada ? '' : ' disabled'}><span data-done>${HECHO}Se completó el ${corta(at)} por ${esc(who)}</span><span data-restore>${DESHACER}Restaurar la nota de ${esc(who)}</span></button>`;

export const referenciaHtml = (id, enlace) => (enlace
  ? `<a class="rv-id" data-marca="referencia-de-la-issue" href="${esc(enlace)}" target="_blank" rel="noopener" title="Abrir el ticket">${esc(id)}</a>`
  : `<span class="rv-id" data-marca="referencia-de-la-issue">${esc(id)}</span>`);

const puntoHtml = (nota) => `<li class="${nota.note ? 'ok' : 'no'}" data-marca="${nota.note ? 'nota-escrita' : 'nota-que-falta'}"><i>${nota.note ? HECHO : FALTA}</i><span>${nota.label}</span><small>${nota.note ? `${corta(nota.note.at)} · ${esc(nota.note.who)}` : 'Falta'}</small></li>`;

export const bloqueadoHtml = (id, comprobado) => `<div class="rb" role="alertdialog" aria-labelledby="rb-title">
    <div class="rb-head" data-marca="cabecera-del-aviso">
      <span class="rb-icon">${AVISO}</span>
      <div>
        <h3 id="rb-title">Aún no se puede escalar</h3>
        <p><b>${esc(id)}</b></p>
      </div>
    </div>
    <ul class="rb-list">${comprobado.notes.map(puntoHtml).join('')}</ul>
    <footer class="rb-foot">
      <button type="button" class="lab-btn primary" data-escalate-chat>Completar con ayuda de la IA</button>
    </footer>
  </div>`;

export const buscandoHtml = () => `<div class="iss-esc-searching" data-marca="buscando-escalados">${loaderHtml({ title: 'Buscando escalados del mismo problema' })}</div>`;

const enlazadoBien = (ticket) => `<small class="ok" data-marca="ticket-reconocido">Correcto${ticket.changed ? `: se guardará como <b>${esc(ticket.value)}</b>` : ''}.</small>`;

const enlazadoMal = (ticket) => (ticket.state === 'many' ? `<small class="bad">Hay ${ticket.tickets.length} claves: escribe solo una.</small>` : `<small class="bad">«${esc(ticket.bad)}» no es una clave: PROYECTO-número o INC y 12 dígitos.</small>`);

export const enlazadoHtml = (texto) => {
  const ticket = ticketDe(texto);
  if (ticket.state === 'empty') return '';
  return (ticket.state === 'ok' ? enlazadoBien : enlazadoMal)(ticket);
};

const pasosHtml = (modo) => {
  const flujo = FLUJOS[modo];
  return `<ol class="rv-steps" data-marca="barra-de-pasos" hidden>${PASOS.filter((paso) => paso.n !== 1).map((paso) => `<li data-step-mark="${paso.n}"${paso.n === flujo.at(-1) ? ' class="last"' : ''}${flujo.includes(paso.n) ? '' : ' hidden'}><i>${paso.n === FEED ? 1 : paso.n - 1}</i><span data-marca="nombre-del-paso">${paso.title}</span></li>`).join('')}</ol>`;
};

const coincidenciasHtml = (encontrados, valores, destinos) => (encontrados.length ? encontrados.map((abierto) => coincidenciaHtml(abierto, valores, destinos)).join('') : '<p class="iss-esc-none">Ningún escalado del mismo problema</p>');

const pasoDeCoincidencias = (encontrados, valores, destinos) => `<section class="rv-step rv-step-one iss-esc-pick" data-rstep="1">
        <div class="iss-esc-find" data-marca="buscador-de-tickets">
          <input type="radio" class="iss-sr" name="linked" value="other" tabindex="-1" aria-hidden="true"${valores.linked === 'other' ? ' checked' : ''} />
          <i>${BUSCAR}</i>
          <input name="linkedOther" class="iss-mono" value="${esc(valores.linkedOther ?? '')}" placeholder="Busca un ticket de Jira: PROYECTO-número o INC…" aria-label="Buscar un ticket de Jira" autocomplete="off" spellcheck="false" />
          <span data-esc-linked>${enlazadoHtml(valores.linkedOther)}</span>
        </div>
        <div class="rv-cap"><b>Tickets que pueden tener similitud con esta incidencia</b></div>
        <div class="rv-text">
          <fieldset class="iss-esc-open" data-marca="coincidencias">
            ${coincidenciasHtml(encontrados, valores, destinos)}
          </fieldset>
        </div>
      </section>`;

const pasoDelComentario = (valores) => `<section class="rv-step rv-step-one" data-rstep="${FEED}" hidden>
        <div class="rv-cap"><b>Comentario para <span class="iss-mono" data-esc-feed-ticket></span></b><small class="iss-esc-from">Se añade al escalado y a Remedy</small></div>
        <div class="rv-text">
          <div class="iss-field rv-grow"><textarea class="rv-ed iss-esc-comment" id="iss-f-comment" name="comment" aria-label="Comentario para el escalado">${esc(valores.comment)}</textarea>${medidorHtml(valores.comment, 'comment')}</div>
        </div>
      </section>`;

const pasoDelDestino = (destinos, valores) => `<section class="rv-step rv-step-one" data-rstep="2" hidden>
        <div class="rv-cap"><b>¿A quién se escala?</b><button type="button" class="rv-link iss-esc-ai" data-esc-help>¿Dudas? Pregúntale a la IA</button></div>
        <div class="rv-text iss-esc-scroll" data-marca="lista-de-destinos">
          ${destinosHtml(destinos, valores)}
        </div>
      </section>`;

const pasoDelMotivo = (valores, analisis) => `<section class="rv-step" data-rstep="3" hidden>
        <div class="rv-cap"><b>Motivo del escalado</b>${marcaHecha(analisis, valores.reason !== analisis.text)}</div>
        <div class="rv-text">
          <div class="iss-field rv-grow"><div class="rv-ed" contenteditable="plaintext-only" id="iss-f-reason" data-ed="reason" role="textbox" aria-multiline="true" aria-label="Motivo del escalado">${aHtml(valores.reason)}</div><input type="hidden" name="reason" value="${esc(valores.reason)}" />${medidorHtml(valores.reason, 'reason')}</div>
        </div>
        <aside class="rv-dock" data-esc-dock>
          <p class="rv-dock-hint">Suelta aquí los archivos</p>
          <div class="iss-esc-files" data-esc-file-list></div>
          <label class="rv-dock-add"><input type="file" multiple data-esc-files />${FICHERO}<span>Archivos</span><small>Pulsa, pega o arrastra</small></label>
        </aside>
      </section>`;

const pasoDeRequisitos = (valores, contexto) => `<section class="rv-step rv-step-one" data-rstep="4" hidden>
        <div class="rv-cap"><b>Lo que pide el destino</b></div>
        <div class="rv-text iss-esc-scroll" data-esc-reqs>${requisitosHtml(valores, contexto)}</div>
      </section>`;

const pasoDelResumen = () => `<section class="rv-step rv-step-one" data-rstep="${ULTIMO}" hidden>
        <div class="rv-cap rv-cap-center rv-cap-final" data-esc-cap hidden><b>Borrador del escalado</b></div>
        <div class="rv-text">
          <div class="rv-review" data-esc-ticket hidden></div>
          ${loaderHtml({ title: '' }).replace('data-loader>', 'data-loader hidden>')}
          <div class="iss-esc-done" data-esc-done hidden></div>
        </div>
      </section>`;

const pieHtml = (guardado) => `<footer>
      <small class="iss-autosave" data-autosave>${guardado ? `Borrador guardado ${localCorta(guardado.at)}` : SE_GUARDA_SOLO}</small>
      <button type="button" class="lab-btn rv-back" data-step-back hidden>Atrás</button>
      <button type="button" class="lab-btn rv-fuera" data-marca="abrir-escalado-por-fuera" title="Ya está escalado por otro canal: registrarlo en Remedy">${EXTERNO}Escalado por fuera</button>
      <button type="button" class="lab-btn primary rv-next" data-step-next>${PASOS[1].title}</button>
      <button type="submit" class="lab-btn primary rv-next" data-confirm-send hidden>Crear escalado</button>
      <button type="button" class="lab-btn primary rv-next" data-esc-close hidden>Cerrar</button>
    </footer>`;

export const formularioHtml = ({ issue, destinos, encontrados, comprobado, guardado, enlace }) => {
  const valores = valoresDeInicio({ issue, abiertos: encontrados, comprobado, guardado });
  const modo = valores.mode === 'link' ? 'link' : 'escalate';
  return `<form class="iss-act-form rv iss-esc" data-act-form="escalate" data-step="1" novalidate>
    <header class="rv-head" data-marca="cabecera-de-escalar"><h3 data-marca="titulo-de-escalar">${issue.status === 'RESOLVED' ? 'Escalar por la causa raíz' : 'Escalar incidencia'}</h3>${referenciaHtml(issue.id, enlace)}</header>
    ${pasosHtml(modo)}
    <input type="hidden" name="step" value="1" />
    <input type="hidden" name="mode" value="${modo}" />
    <div class="rv-body" data-marca="cuerpo-de-escalar">
      ${pasoDeCoincidencias(encontrados, valores, destinos)}

      ${pasoDelComentario(valores)}

      ${pasoDelDestino(destinos, valores)}

      ${pasoDelMotivo(valores, comprobado.analysis)}

      ${pasoDeRequisitos(valores, { issue, destinos })}

      ${pasoDelResumen()}
    </div>
    <p class="iss-act-err" data-marca="error-de-escalar" hidden></p>
    ${pieHtml(guardado)}
    <section class="iss-esc-detail" data-esc-detail hidden></section>
    <section class="iss-esc-detail iss-esc-fuera" data-esc-fuera aria-label="Escalado por fuera" hidden></section>
  </form>`;
};
