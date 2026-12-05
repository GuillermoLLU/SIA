import { esc } from './html.js';

// phases: los textos de las fases, en orden (sin ninguna, solo el giro)
export const loaderHtml = ({ title, phases = [] }) => `<div class="ld" data-loader>
    <h4 class="ld-title" data-loader-title>${esc(title)}</h4>
    <i class="ld-spin"></i>
    <ol class="ld-phases" data-phases>${phasesHtml(phases)}</ol>
  </div>`;
export const phasesHtml = (phases) => phases.map((text, k) => `<li data-phase="${k}"><i></i>${esc(text)}</li>`).join('');

// En la lista de fases, la fase i es la actual y las anteriores quedan hechas
export const markPhase = (list, i) => {
  [...list.children].forEach((li, k) => { li.classList.toggle('done', k < i); li.classList.toggle('doing', k === i); });
};
