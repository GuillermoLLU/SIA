import { CSV_PHASES } from './progress.js';

export const cancellable = (phase, phases) => phase !== 'clear' && !(phases === CSV_PHASES && phase === 'compute');
