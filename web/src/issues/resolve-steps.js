import { STEPS, LAST } from './resolve-step-list.js';
import { FULL, noteQuality } from './quality.js';

export const acceptsImages = (n) => Boolean(STEPS[n - 1].text);

export const emptyTarget = (n) => (STEPS[n - 1].text ? 'editor' : 'cats');

export const briefField = (n, values) => {
  const step = STEPS[n - 1];
  const field = step.text ? step.fields[0] : null;
  return field && noteQuality(values[field], FULL[field]).level === 'low' ? field : null;
};

export const leavesReport = (prev, n) => prev === LAST && n !== LAST;

export const reportActive = (n) => n === LAST;
