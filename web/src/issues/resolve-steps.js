import { STEPS } from './resolve-form.js';
import { FULL, noteQuality } from './quality.js';

export const briefField = (n, values) => {
  const step = STEPS[n - 1];
  const field = step.text ? step.fields[0] : null;
  return field && noteQuality(values[field], FULL[field]).level === 'low' ? field : null;
};
