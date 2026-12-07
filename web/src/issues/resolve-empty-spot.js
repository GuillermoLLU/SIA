import { toText } from './tag-editor.js';

export const emptyEditor = (f, n) => {
  const ed = [...f.querySelectorAll(`[data-rstep="${n}"] .rv-ed`)].find((a) => !toText(a).trim());
  return ed ? [ed, ed.closest('.iss-field')] : null;
};

