import { toText } from './tag-editor.js';

export const focusIn = (f, n) => (f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, input:checked)`) || f.querySelector(`[data-rstep="${n}"] input`))?.focus({ preventScroll: true });

export const emptyEditor = (f, n) => {
  const ed = [...f.querySelectorAll(`[data-rstep="${n}"] .rv-ed`)].find((a) => !toText(a).trim());
  return ed ? [ed, ed.closest('.iss-field')] : null;
};

export const emptyCats = (f) => {
  const cats = f.querySelector('[data-cats]');
  return [cats, cats];
};
