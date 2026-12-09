import { esc } from '../../ui/html.js';
import { phasesHtml } from '../../ui/loader.js';
import { BACK_ARROW } from '../../ui/wizard.js';
import { abreTicket, destinoDe, etiquetaDePrioridad, marcados, minimosDe } from './ayudantes-destinos.js';
import { cuando, kbDe, notaDe } from './ayudantes-textos.js';
import { FICHERO } from './constantes-iconos.js';
import { AL_CENTRO_Y_PENDIENTE, FASES_AL_ESCALAR, FASES_AL_UNIR, FASES_DEL_BORRADOR, UNIFICAR } from './constantes.js';

const datoHtml = (etiqueta, valor) => `<div><dt>${etiqueta}</dt><dd>${valor}</dd></div>`;

const descripcionHtml = (abierto) => (abierto.description ? `<section class="iss-esc-detail-sec"><h4>Descripción</h4><p>${esc(abierto.description)}</p></section>` : '');

const comentarioHtml = (abierto) => (abierto.comment ? `<p><small>${esc(abierto.comment.by)} · ${cuando(abierto.comment.at)}</small>${esc(abierto.comment.text)}</p>` : '<p class="iss-esc-none-text">Aún sin comentarios.</p>');

const esperandoHtml = (abierto) => (abierto.waiting.length ? `<section class="iss-esc-detail-sec"><h4>Incidencias esperando</h4><ul class="iss-esc-waiting">${abierto.waiting.map((espera) => `<li><span class="iss-mono">${esc(espera.id)}</span> · ${esc(espera.center)}</li>`).join('')}</ul></section>` : '');

export const detalleHtml = (abierto, destinos) => `<header class="iss-esc-detail-h">
      <button type="button" class="lab-btn iss-esc-detail-back" data-detail-back>${BACK_ARROW}Volver al listado</button>
      <h3 data-marca="titulo-del-detalle">${esc(abierto.title)}</h3>
      <b class="iss-mono">${esc(abierto.ticket)}</b>
    </header>
    <dl class="iss-esc-facts">
      ${datoHtml('Estado', `<span class="iss-esc-state">${esc(abierto.state || '—')}</span>`)}
      ${datoHtml('Prioridad', esc(abierto.priority ? etiquetaDePrioridad(abierto.priority) : '—'))}
      ${datoHtml('Equipo', esc(destinos.find((destino) => destino.id === abierto.dest)?.name ?? '—'))}
      ${datoHtml('Abierto', cuando(abierto.since))}
      ${datoHtml('Último movimiento', cuando(abierto.moved))}
      ${datoHtml('Esperando', `${abierto.issues} ${abierto.issues === 1 ? 'incidencia' : 'incidencias'}`)}
    </dl>
    ${descripcionHtml(abierto)}
    <section class="iss-esc-detail-sec"><h4>Último comentario</h4>${comentarioHtml(abierto)}</section>
    ${esperandoHtml(abierto)}`;

export const fasesDelBorradorHtml = (conFicheros) => phasesHtml(conFicheros ? [...FASES_DEL_BORRADOR.slice(0, 2), UNIFICAR, FASES_DEL_BORRADOR[2]] : FASES_DEL_BORRADOR);

export const fasesDeCierreHtml = (modo, causaRaiz) => phasesHtml([...(modo === 'link' ? FASES_AL_UNIR : FASES_AL_ESCALAR), ...(causaRaiz ? [] : AL_CENTRO_Y_PENDIENTE)]);

const clase = (destino) => {
  if (destino?.opens === 'jira') return `Jira de ${destino.project}`;
  return destino?.opens === 'remedy' ? 'incidencia de Remedy' : 'sin herramienta';
};

const filasDelTicket = (valores, { issue, destinos, comprobado }) => {
  const destino = destinoDe(valores, destinos);
  const minimos = minimosDe(issue, destino);
  const hechos = marcados(valores);
  return [
    ['Destino', `${destino?.name ?? valores.destOther} · ${clase(destino)}`],
    destino?.opens === 'jira' && ['Prioridad del Jira', etiquetaDePrioridad(valores.jiraPriority)],
    ['Título', `${issue.id} · ${issue.text}`],
    ['Motivo del escalado', valores.reason],
    notaDe(comprobado, 'initial') && ['Situación inicial', notaDe(comprobado, 'initial')],
    notaDe(comprobado, 'recurrence') && ['Recurrencia', notaDe(comprobado, 'recurrence')],
    comprobado.analysis.text.trim() !== valores.reason.trim() && ['Análisis', comprobado.analysis.text],
    ['Antecedentes', comprobado.background.text],
    minimos.length && ['Lo mínimo', minimos.filter((minimo) => hechos.includes(minimo.key)).map((minimo) => minimo.title).join(' · ') || 'Nada confirmado'],
    !abreTicket(destino) && ['Evidencia', valores.sent],
  ].filter(Boolean);
};

const adjuntoHtml = (fichero) => `<div class="rv-rep-att"><i>${FICHERO}</i><div><b data-marca="adjunto">${esc(fichero.name)}</b><small>Adjunto · ${kbDe(fichero.size)}</small></div></div>`;

export const ticketHtml = (valores, contexto) => `<div class="rv-rpanel"><section class="rv-rep rv-rep-mail">
          <div class="rv-rep-edit" data-marca="borrador-del-ticket" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Borrador del escalado">${filasDelTicket(valores, contexto).map(([titulo, texto]) => `<h5 data-marca="apartado-del-ticket">${titulo}</h5><p>${esc(texto)}</p>`).join('')}</div>
          ${contexto.ficheros.map(adjuntoHtml).join('')}
        </section></div>`;

// enviado: lo que ha hecho el bridge al unir ({ jira: 'commented' | 'skipped' }): con el Sandbox, también el comentario en Jira
const loHechoHtml = (modo, causaRaiz, enviado) => {
  if (modo === 'link') return `${enviado?.jira === 'commented' ? 'Comentado en Jira y en Remedy' : 'Anotado en Remedy (en Jira se comenta solo con el Sandbox)'} · ${causaRaiz ? 'Sigue Resuelta' : 'Pendiente (proveedor) · Centro avisado'}`;
  return causaRaiz ? 'Registrado en Remedy · Sigue Resuelta' : 'Registrado en Remedy · Pendiente (proveedor) · Centro avisado';
};

const elTicketHtml = (resultado) => (resultado ? `<div class="iss-esc-ticket"><span>Escalado</span><code data-marca="clave-escalada">${esc(resultado.ticket)}</code><button type="button" class="lab-btn" data-copy="${esc(resultado.ticket)}">Copiar</button></div>
          ${resultado.sample ? '<small data-marca="clave-de-ejemplo">De ejemplo hasta conectar Jira</small>' : ''}` : '');

export const finHtml = (resultado, destino, modo, causaRaiz, enviado = null) => `<i class="iss-esc-done-ok" aria-hidden="true">✓</i>
          <h4 data-marca="resultado">${modo === 'link' ? 'Escalado actualizado' : `Nuevo escalado a ${esc(destino)}`}</h4>
          <p data-marca="lo-hecho">${loHechoHtml(modo, causaRaiz, enviado)}</p>
          ${elTicketHtml(resultado)}`;
