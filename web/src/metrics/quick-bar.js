import { QUICK_PRESETS, presetOf } from './period.js';

export const presetPick = (m) => {
  const now = presetOf(m);
  return `<div class="mt-seg mt-seg-sm" role="group" aria-label="Fechas rápidas">${QUICK_PRESETS.map(([k, l]) => `<button class="mt-seg-b ${now === k ? 'mt-on' : ''}" data-preset="${k}" aria-pressed="${now === k}"${now === k ? '' : ' data-tip="Clic: este periodo."'}>${l}</button>`).join('')}</div>`;
};
