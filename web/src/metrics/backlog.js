import { isEscalated } from './model.js';

export const escalated = (m) => (i) => isEscalated(m.C, i);
