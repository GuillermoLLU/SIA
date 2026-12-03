import { esc } from '../../ui/html.js';
import { CRITICIDADES } from './constantes.js';

const datoHtml = (etiqueta, valor, clase) => `<div${clase ? ` class="${clase}"` : ''}><dt>${etiqueta}</dt><dd>${valor}</dd></div>`;

const datosHtml = (issue) => `<dl class="sp-facts">
        ${datoHtml('Centro', `<span class="iss-code">${esc(issue.center || '—')}</span>`, '')}
        ${datoHtml('Criticidad', esc(CRITICIDADES[issue.priority] || issue.priority || '—'), `k-sev ${esc(issue.priority || '')}`)}
      </dl>`;

const columnaHtml = (issue, lado) => {
  const original = lado === 'keep';
  return `<section class="sp-col${original ? '' : ' new'}" aria-label="${original ? 'La issue original' : 'La issue nueva'}">
      <h4>${original ? 'Original' : 'Nueva'} <small>${original ? esc(issue.id) : 'INC por generar'}</small></h4>
      <div class="sp-row"><input class="sp-ttl" name="${lado}Title" value="${esc(issue.text || '')}" aria-label="Título de la ${original ? 'original' : 'nueva'}" autocomplete="off" />${datosHtml(issue)}</div>
      <label class="sp-lbl" for="sp-${lado}-desc">Lo que dice el centro</label>
      <div class="sp-desc-box">
        <textarea class="sp-desc" id="sp-${lado}-desc" name="${lado}Desc" placeholder=" " spellcheck="false">${original ? esc(issue.notes || '') : ''}</textarea>
        ${original ? '' : '<p class="sp-empty" aria-hidden="true"><b>Pega aquí el segundo problema</b>Córtalo de la original y reescríbelo como haga falta</p>'}
      </div>
    </section>`;
};

export const formularioHtml = (issue) => `<form class="iss-act-form sp" data-act-form="split" novalidate>
    <header><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><h3>Dividir ${esc(issue.id)} en dos</h3><span>Mismos datos · descripción repartida</span></header>
    <div class="sp-cols">
      ${columnaHtml(issue, 'keep')}
      ${columnaHtml(issue, 'new')}
    </div>
    <footer><span class="sp-hint">Selecciona en la original lo del segundo problema, córtalo y pégalo en la nueva</span><p class="iss-act-err" data-marca="error-de-dividir" hidden></p><button type="submit" class="lab-btn primary" data-marca="generar-division" disabled>Actualizar y generar</button></footer>
  </form>`;
