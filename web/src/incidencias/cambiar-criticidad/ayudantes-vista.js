import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { CRITICIDADES, FALTA_OTRA_CRITICIDAD } from './constantes.js';

export const ventanaHtml = (issue) => `<div class="iss-modal" data-marca="ventana-de-cambiar-criticidad">
    <form class="iss-act-form" data-act-form="priority" novalidate>
      <header><h3>Cambiar la criticidad</h3><span>${esc(issue.id)}</span></header>
      <div class="iss-field cc-priority"><span>Criticidad</span>${pickerHtml({ id: 'cc-f-priority', name: 'priority', value: issue.priority, placeholder: issue.priority || '—', groups: CRITICIDADES })}</div>
      <label class="iss-field" for="cc-f-comment"><span>Motivo</span><textarea id="cc-f-comment" name="comment" rows="4" placeholder="Por qué cambia la criticidad" data-marca="motivo-del-cambio-de-criticidad"></textarea></label>
      <footer><span class="cc-falta" data-marca="falta-para-guardar-la-criticidad">${FALTA_OTRA_CRITICIDAD}</span><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="guardar-la-criticidad" disabled>Guardar</button></footer>
    </form>
  </div>`;
