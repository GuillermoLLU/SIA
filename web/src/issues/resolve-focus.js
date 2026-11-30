import { flashEmpty } from '../ui/wizard.js';
import { toText } from './tag-editor.js';
import { STEPS } from './resolve-step-list.js';
import { emptyTarget } from './resolve-steps.js';
import { categoryLabel } from './resolve-category.js';

export const focusIn = (f, n) => (f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, input:checked)`) || f.querySelector(`[data-rstep="${n}"] input`))?.focus({ preventScroll: true });

const emptyEditor = (f, n) => {
  const ed = [...f.querySelectorAll(`[data-rstep="${n}"] .rv-ed`)].find((a) => !toText(a).trim());
  return ed ? [ed, ed.closest('.iss-field')] : null;
};

const emptyCats = (f) => {
  const cats = f.querySelector('[data-cats]');
  return [cats, cats];
};

export const flashMissing = (f, n) => {
  const spot = ({ editor: emptyEditor, cats: emptyCats })[emptyTarget(n)](f, n);
  if (spot) flashEmpty(...spot, STEPS[n - 1].empty);
};

export const paintCategorySearch = (f, state) => {
  const box = f.querySelector('[data-cats]');
  const keep = new Set(state.visible);
  f.elements.category.value = state.category;
  box.querySelectorAll('[data-pick-opt]').forEach((li) => { li.hidden = !keep.has(li.dataset.pickOpt); });
  box.querySelector('.rv-catbox-none').hidden = !state.none;
  box.querySelector('[data-cat-search]').setAttribute('aria-expanded', String(state.open));
  box.querySelector('.pick-list').hidden = !state.open;
};

export const settleCategoryBox = (f, categories) => {
  f.querySelector('[data-cat-search]').value = categoryLabel(categories, f.elements.category.value);
};

export const syncCategoryBox = (f, categories) => {
  settleCategoryBox(f, categories);
  const box = f.querySelector('[data-cats]');
  box.querySelectorAll('[data-pick-opt]').forEach((li) => { li.hidden = false; });
  box.querySelector('.rv-catbox-none').hidden = true;
};
