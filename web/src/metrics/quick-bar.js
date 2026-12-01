// Las fechas rápidas de la barra de arriba de Métricas (sin DOM; los clics, en metrics-view.js): valen para todas las
// pestañas. Las que se ofrecen, QUICK_PRESETS (period.js); clic en una, ese periodo (data-preset). m: el modelo (model.js).
import { QUICK_PRESETS, presetOf } from './period.js';

// la de ahora, marcada
export const presetPick = (m) => {
  const now = presetOf(m);
  return `<div class="mt-seg mt-seg-sm" role="group" aria-label="Fechas rápidas">${QUICK_PRESETS.map(([k, l]) => `<button class="mt-seg-b ${now === k ? 'mt-on' : ''}" data-preset="${k}" aria-pressed="${now === k}"${now === k ? '' : ' data-tip="Clic: este periodo."'}>${l}</button>`).join('')}</div>`;
};
