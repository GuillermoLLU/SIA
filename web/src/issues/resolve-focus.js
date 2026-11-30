import { flashEmpty } from '../ui/wizard.js';
import { STEPS } from './resolve-step-list.js';
import { emptyTarget, reportActive } from './resolve-steps.js';
import { categoryLabel } from './resolve-category.js';
import { emptyEditor, emptyCats } from './resolve-empty-spot.js';

export const focusIn = (f, n) => (f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, input:checked)`) || f.querySelector(`[data-rstep="${n}"] input`))?.focus({ preventScroll: true });

export const flashMissing = (f, n) => {
  const spot = ({ editor: emptyEditor, cats: emptyCats })[emptyTarget(n)](f, n);
  if (spot) flashEmpty(...spot, STEPS[n - 1].empty);
};

export const onReport = (f) => f.isConnected && reportActive(Number(f.dataset.step));

export const clearCategory = (f) => { f.elements.category.value = ''; };

export const paintCategorySearch = (f, state) => {
  const box = f.querySelector('[data-cats]');
  const keep = new Set(state.visible);
  box.querySelectorAll('[data-pick-opt]').forEach((li) => { li.hidden = !keep.has(li.dataset.pickOpt); });
  box.querySelector('.rv-catbox-none').hidden = !state.none;
  box.querySelector('[data-cat-search]').setAttribute('aria-expanded', 'true');
  box.querySelector('.pick-list').hidden = false;
};

export const settleCategoryBox = (f, categories) => {
  f.querySelector('[data-cat-search]').value = categoryLabel(categories, f.elements.category.value);
};

export const resetCategoryList = (f) => {
  const box = f.querySelector('[data-cats]');
  box.querySelectorAll('[data-pick-opt]').forEach((li) => { li.hidden = false; });
  box.querySelector('.rv-catbox-none').hidden = true;
};
