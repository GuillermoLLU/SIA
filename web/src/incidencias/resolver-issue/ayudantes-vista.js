import { esc } from '../../ui/html.js';
import { calidadDe, corta, imagenesDelTexto, localCorta } from './ayudantes-reglas.js';
import { aHtml, muelleHtml } from './ayudantes-vista-imagenes.js';
import { panelDeGenerar, cargandoHtml } from './ayudantes-vista-informe.js';
import { AVISO, CHISPA, DESHACER, FALTA, HECHO } from './constantes-iconos.js';
import { PASOS, PLENO, PREGUNTAS, SE_GUARDA_SOLO, ULTIMO } from './constantes.js';

export const medidorHtml = (texto, campo) => {
  const { level, pct, label } = calidadDe(texto, PLENO[campo]);
  return `<div class="rv-meter" data-meter="${campo}" data-level="${level}" aria-hidden="true"><div class="rv-meter-bar"><i style="width:${pct}%"></i></div><span>${label}</span></div>`;
};

export const marcaHecha = ({ at, who, text }, cambiada) => `<button type="button" class="rv-done${cambiada ? ' changed' : ''}" data-restore-note data-original="${esc(text)}"${cambiada ? '' : ' disabled'}><span data-done>${HECHO}Se completó el ${corta(at)} por ${esc(who)}</span><span data-restore>${DESHACER}Restaurar la nota de ${esc(who)}</span></button>`;

const editorHtml = (campo, texto) => `<div class="rv-ed" contenteditable="plaintext-only" id="iss-f-${campo}" data-ed="${campo}" role="textbox" aria-multiline="true">${aHtml(texto)}</div><input type="hidden" name="${campo}" value="${esc(texto)}" />`;

const puntoHtml = (nota) => `<li class="${nota.note ? 'ok' : 'no'}"><i>${nota.note ? HECHO : FALTA}</i><span>${nota.label}</span><small>${nota.note ? `${corta(nota.note.at)} · ${esc(nota.note.who)}` : 'Falta'}</small></li>`;

export const bloqueadoHtml = (id, comprobado) => `<div class="rb" role="alertdialog" aria-labelledby="rb-title">
    <div class="rb-head">
      <span class="rb-icon">${AVISO}</span>
      <div>
        <h3 id="rb-title">Aún no se puede resolver</h3>
        <p><b>${esc(id)}</b></p>
      </div>
    </div>
    <ul class="rb-list">${comprobado.notes.filter((nota) => nota.key !== 'resolution').map(puntoHtml).join('')}</ul>
    <footer class="rb-foot">
      <button type="button" class="lab-btn primary" data-resolve-chat>Completar con ayuda de la IA</button>
    </footer>
  </div>`;

const pasoHtml = (paso) => `<li data-step-mark="${paso.n}"${paso.n === ULTIMO ? ' class="last"' : ''}${paso.n === 1 ? ' aria-current="step"' : ''}><i>${paso.n}</i><span>${paso.title}</span></li>`;

const agrupar = (lista, paso) => {
  const anterior = lista.at(-1);
  if (paso.group && anterior.group === paso.group) anterior.pasos.push(paso);
  else lista.push({ group: paso.group, pasos: [paso] });
  return lista;
};

const grupoHtml = ({ group, pasos }) => `<li class="rv-steps-group"><ol>${pasos.map(pasoHtml).join('')}</ol><b>${group}</b></li><li class="rv-steps-link"></li>`;

const pasosHtml = () => `<ol class="rv-steps">${PASOS.reduce(agrupar, []).map((tramo) => (tramo.group ? grupoHtml(tramo) : pasoHtml(tramo.pasos[0]))).join('')}</ol>`;

export const referenciaHtml = (id, enlace) => (enlace
  ? `<a class="rv-id" href="${esc(enlace)}" target="_blank" rel="noopener" title="Abrir el ticket">${esc(id)}</a>`
  : `<span class="rv-id">${esc(id)}</span>`);

const pasoDeLaNota = (comprobado, guardado, imagenes) => {
  const nota = guardado?.note ?? comprobado.resolution?.text ?? '';
  return `<section class="rv-step" data-rstep="1">
        <div class="rv-cap"><b>Nota interna de resolución</b>${comprobado.resolution ? marcaHecha(comprobado.resolution, nota !== comprobado.resolution.text) : ''}</div>
        <div class="rv-text">
          <div class="iss-field rv-grow">${editorHtml('note', nota)}${medidorHtml(nota, 'note')}</div>
        </div>
        ${muelleHtml(imagenes, null, imagenes.length)}
      </section>`;
};

const pasoDePregunta = (pregunta, propuesta, guardado, imagenes) => {
  const texto = guardado?.[pregunta.name] ?? propuesta?.value ?? '';
  return `<section class="rv-step" data-rstep="${pregunta.n}" hidden>
        <div class="rv-cap"><b>${pregunta.label}</b></div>
        <div class="rv-text">
          <div class="iss-field rv-grow">${editorHtml(pregunta.name, texto)}${medidorHtml(texto, pregunta.name)}</div>
        </div>
        ${muelleHtml(imagenesDelTexto(imagenes, texto), pregunta.name, imagenes.length)}
      </section>`;
};

const avisosHtml = (avisos) => (avisos.length ? `<ul class="rv-warn" data-warn hidden>${avisos.map((aviso) => `<li>${esc(aviso)}</li>`).join('')}</ul>` : '');

const pasoDelInforme = (comprobado, categorias, guardado) => `<section class="rv-step rv-step-one" data-rstep="${ULTIMO}" hidden>
        <div class="rv-cap rv-cap-center" data-gen-cap hidden><b data-gen-title></b><em data-gen-state hidden></em></div>
        <div class="rv-text">
          ${panelDeGenerar(categorias, guardado)}
          ${cargandoHtml()}
          <div class="rv-review" data-review hidden></div>
          ${avisosHtml(comprobado.warnings)}
        </div>
      </section>`;

const pieHtml = (guardado) => `<footer>
      <small class="iss-autosave" data-autosave>${guardado ? `Borrador guardado ${localCorta(guardado.at)}` : SE_GUARDA_SOLO}</small>
      <button type="button" class="lab-btn rv-back" data-step-back hidden>Atrás</button>
      <button type="button" class="lab-btn primary rv-next" data-step-next>${PASOS[1].title}</button>
      <button type="button" class="lab-btn primary rv-next" data-generate hidden>${CHISPA}Generar informe</button>
      <button type="submit" class="lab-btn primary rv-next" data-confirm-send hidden>Resolver incidencia</button>
    </footer>`;

export const formularioHtml = ({ id, comprobado, categorias, guardado, enlace }) => {
  const imagenes = guardado?.images ?? [];
  return `<form class="iss-act-form rv" data-act-form="resolve" data-step="1" novalidate>
    <header class="rv-head"><h3>Resolver incidencia</h3>${referenciaHtml(id, enlace)}</header>
    ${pasosHtml()}
    <input type="hidden" name="step" value="1" />
    <div class="rv-body">
      ${pasoDeLaNota(comprobado, guardado, imagenes)}
      ${PREGUNTAS.map((pregunta) => pasoDePregunta(pregunta, comprobado.draft[pregunta.name], guardado, imagenes)).join('\n      ')}
      ${pasoDelInforme(comprobado, categorias, guardado)}
    </div>
    <p class="iss-act-err" hidden></p>
    ${pieHtml(guardado)}
  </form>`;
};
