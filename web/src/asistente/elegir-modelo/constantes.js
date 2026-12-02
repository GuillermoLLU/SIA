export const HUECO_PX = 6;
export const MARGEN_PX = 8;
export const DE_SERIE = 'De serie';
export const EL_DE_SERIE = 'el de serie';
export const SIN_ELEGIR = { model: null, effort: null, models: [], modelVia: null };
export const ESFUERZOS = new Map([
  ['minimal', { etiqueta: 'Mínimo', pista: 'casi sin pensar' }],
  ['low', { etiqueta: 'Bajo', pista: 'rápido, directo' }],
  ['medium', { etiqueta: 'Medio', pista: '' }],
  ['high', { etiqueta: 'Alto', pista: '' }],
  ['xhigh', { etiqueta: 'Muy alto', pista: 'tareas largas' }],
  ['max', { etiqueta: 'Máximo', pista: 'acertar antes que tardar' }],
]);
const ABAJO = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
export const FICHAS = `<button type="button" class="cv-foot-pick" data-marca="elegir-modelo" data-elige="model" title="Cambiar el modelo de este chat"><span>Modelo</span><b data-marca="modelo-elegido"></b>${ABAJO}</button>
      <button type="button" class="cv-foot-pick" data-marca="elegir-esfuerzo" data-elige="effort" title="Cuánto piensa antes de responder"><span>Esfuerzo</span><b data-marca="esfuerzo-elegido"></b>${ABAJO}</button>`;
export const TITULOS = { model: 'Modelo del chat', effort: 'Esfuerzo al pensar' };
