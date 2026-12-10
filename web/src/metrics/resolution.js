import { isEscalated } from './model.js';

export const solved = (m) => (i) => m.DIMS.tb.get(i) < 8;
export const escalated = (m) => (i) => isEscalated(m.C, i);

const JIRA_MAX = 8;

// Pinchar un proyecto: solo ese (y otro clic en uno ya elegido lo quita); con Ctrl (multi), lo añade o lo quita, sin pasar
// de JIRA_MAX.
export const toggleProject = (picked, k, multi = false) => {
  if (picked.includes(k)) return picked.filter((x) => x !== k);
  if (!multi) return [k];
  return picked.length < JIRA_MAX ? [...picked, k] : picked;
};
