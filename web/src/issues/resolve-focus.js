import { flashEmpty } from '../ui/wizard.js';
import { STEPS } from './resolve-step-list.js';
import { reportActive } from './resolve-steps.js';
import { emptyEditor } from './resolve-empty-spot.js';

export const focusIn = (f, n) => (f.querySelector(`[data-rstep="${n}"] :is(.rv-ed, input:checked)`) || f.querySelector(`[data-rstep="${n}"] input`))?.focus({ preventScroll: true });

export const flashMissing = (f, n) => {
  const spot = emptyEditor(f, n);
  if (spot) flashEmpty(...spot, STEPS[n - 1].empty);
};

export const onReport = (f) => f.isConnected && reportActive(Number(f.dataset.step));
