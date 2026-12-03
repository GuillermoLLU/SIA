import { esc } from '../../ui/html.js';
import { abreTicket, destinoDe, grupoDe, marcados, minimosDe, prioridadJira, sinNivel } from './ayudantes-destinos.js';
import { cuando, etiquetaDeImagen, kbDe } from './ayudantes-textos.js';
import { FALTA, HECHO, INFO } from './constantes-iconos.js';
import { ETIQUETA, FUERA_DEL_MAPA, GRUPOS, PRIORIDADES_JIRA } from './constantes.js';

export const fichaHtml = (n) => `<span class="rv-chip" data-marca="ficha" contenteditable="false" draggable="true" data-n="${n}">${etiquetaDeImagen(n)}</span>`;

export const aHtml = (texto) => esc(texto).replaceAll(ETIQUETA, (etiqueta, n) => fichaHtml(n));

export const tarjetaHtml = (nombre, valor, marcada, cuerpo) => `<label class="iss-esc-card" data-marca="tarjeta"><input type="radio" class="iss-sr" name="${nombre}" value="${esc(valor)}"${marcada ? ' checked' : ''} />${cuerpo}</label>`;

const cuantasEsperan = (n) => `${n} ${n === 1 ? 'issue' : 'issues'}`;

export const coincidenciaHtml = (abierto, valores, destinos) => tarjetaHtml('linked', abierto.ticket, valores.linked === abierto.ticket,
  `<span><b class="iss-mono" data-marca="clave-del-escalado">${esc(abierto.ticket)}</b> · ${esc(destinos.find((destino) => destino.id === abierto.dest)?.name ?? '')}</span><small>${esc(abierto.title)} · ${cuantasEsperan(abierto.issues)} esperando · abierto el ${cuando(abierto.since)}</small>
              <span class="iss-esc-why"><small>${abierto.why.map(esc).join(' · ')}</small><button type="button" class="rv-link" data-ticket-detail="${esc(abierto.ticket)}">Ver detalle</button></span>`);

const opcionDeDestino = (destino, valores, plano) => `<div class="iss-esc-dest"><label class="iss-esc-seg" data-marca="destino"><input type="radio" class="iss-sr" name="dest" value="${esc(destino.id)}"${valores.dest === destino.id ? ' checked' : ''} /><span>${esc(plano ? sinNivel(destino.name) : destino.name)}</span></label>${destino.id === FUERA_DEL_MAPA.id ? ''
  : `<button type="button" class="iss-esc-info" data-dest-help="${esc(destino.id)}" aria-label="Qué cubre ${esc(destino.name)}" title="Qué cubre">${INFO}</button>`}</div>`;

const otroHtml = (valores) => `<label class="iss-field iss-esc-otherbox" for="iss-f-destOther" data-esc-other${valores.dest === FUERA_DEL_MAPA.id ? '' : ' hidden'}><input id="iss-f-destOther" name="destOther" value="${esc(valores.destOther ?? '')}" placeholder="Equipo o proveedor" aria-label="Equipo o proveedor" /></label>`;

const grupoHtml = (titulo, lista, valores, plano, extra) => `<section class="iss-esc-group">
            <h4>${titulo}</h4>
            <div class="iss-esc-dests">${lista.map((destino) => opcionDeDestino(destino, valores, plano)).join('')}${extra}</div>
          </section>`;

export const destinosHtml = (destinos, valores) => `${GRUPOS.map((grupo, i) => grupoHtml(grupo.titulo, destinos.filter((destino) => grupoDe(destino) === i), valores, grupo.plano, '')).join('')}${grupoHtml('Fuera del mapa', [FUERA_DEL_MAPA], valores, false, otroHtml(valores))}`;

const prioridadesHtml = (valores, toca) => `<section class="iss-esc-req"><h4 data-marca="apartado-de-requisitos">Prioridad del Jira</h4>
          <div class="iss-esc-prios">${PRIORIDADES_JIRA.map((prioridad) => tarjetaHtml('jiraPriority', prioridad.id, (valores.jiraPriority || toca) === prioridad.id, `<b>${prioridad.label}</b>${prioridad.id === toca ? '<em>La de su criticidad</em>' : ''}<small>${prioridad.when}</small>`)).join('')}</div>
        </section>`;

const asuntoHtml = (asunto) => (asunto ? `<p class="iss-esc-subject"><code>${esc(asunto)}</code><button type="button" class="rv-link" data-copy="${esc(asunto)}">Copiar asunto</button></p>` : '');

const minimoHtml = (minimo, hechos) => `<li${minimo.required ? '' : ' class="opt"'}><label><input type="checkbox" class="iss-sr" data-min="${minimo.key}"${hechos.includes(minimo.key) ? ' checked' : ''} /><i>${HECHO}${FALTA}</i><span><b>${minimo.title}</b>${minimo.text}</span><small data-on>Hecho</small><small data-off>${minimo.required ? 'Falta' : 'Si aplica'}</small></label>${asuntoHtml(minimo.subject)}</li>`;

const minimosHtml = (destino, minimos, hechos) => `<section class="iss-esc-req" data-mins-box><h4 data-marca="apartado-de-requisitos">Lo mínimo para ${esc(destino.name)}</h4>
          <ul class="iss-esc-mins">${minimos.map((minimo) => minimoHtml(minimo, hechos)).join('')}</ul>
        </section>`;

const evidenciaHtml = (valores) => `<section class="iss-field iss-esc-req"><h4 data-marca="apartado-de-requisitos">¿Qué has enviado y por dónde?</h4>
          <textarea class="rv-ed iss-esc-sent" id="iss-f-sent" name="sent" aria-label="Qué has enviado y por dónde" placeholder="Correo a las 10:12 con logs y captura">${esc(valores.sent ?? '')}</textarea>
        </section>`;

export const requisitosHtml = (valores, { issue, destinos }) => {
  const destino = destinoDe(valores, destinos);
  const minimos = minimosDe(issue, destino);
  const partes = [
    destino?.opens === 'jira' ? prioridadesHtml(valores, prioridadJira(issue.priority)) : '',
    minimos.length ? minimosHtml(destino, minimos, marcados(valores)) : '',
    abreTicket(destino) ? '' : evidenciaHtml(valores),
  ].filter(Boolean);
  return `${partes.join('') || '<p class="iss-esc-none" data-marca="apartado-de-requisitos">No pide nada más.</p>'}
        ${destino?.opens === 'jira' ? '' : `<input type="hidden" name="jiraPriority" value="${esc(valores.jiraPriority ?? '')}" />`}
        ${abreTicket(destino) ? `<input type="hidden" name="sent" value="${esc(valores.sent ?? '')}" />` : ''}
        <input type="hidden" name="mins" value="${esc(valores.mins ?? '')}" />`;
};

const quitarHtml = (fichero, i) => `<button type="button" class="rv-img-x" data-file-drop="${i}" aria-label="Quitar ${esc(fichero.name)}">×</button>`;

const miniaturaHtml = (fichero, i) => `<figure class="rv-img" draggable="true" data-img="${fichero.n}" title="${esc(fichero.name)} · ${kbDe(fichero.size)}. Arrástrala al texto para colocarla"><img data-marca="miniatura" src="${esc(fichero.url)}" alt="" /><figcaption data-marca="pie-de-la-miniatura">${etiquetaDeImagen(fichero.n)}</figcaption>${quitarHtml(fichero, i)}</figure>`;

const otroFicheroHtml = (fichero, i) => `<li data-marca="otro-archivo"><span>${esc(fichero.name)}</span><small>${kbDe(fichero.size)}</small>${quitarHtml(fichero, i)}</li>`;

export const ficherosHtml = (ficheros) => {
  const imagenes = ficheros.map((fichero, i) => (fichero.n ? miniaturaHtml(fichero, i) : '')).join('');
  const otros = ficheros.map((fichero, i) => (fichero.n ? '' : otroFicheroHtml(fichero, i))).join('');
  return `${imagenes}${otros ? `<ul class="rv-extras">${otros}</ul>` : ''}`;
};
