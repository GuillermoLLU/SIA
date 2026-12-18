import { breve } from '../compartido/breve.js';

export const quienLaTiene = (cogidas, id) => {
  const cogida = cogidas.find((fila) => fila.issue_id === id);
  return cogida ? { id: cogida.user_id, name: cogida.user_name, at: cogida.claimed_at } : null;
};

export const delMismoCentro = (issues, issue) => (issue.center ? issues.filter((otra) => otra.center === issue.center && otra.id !== issue.id).map(breve) : []);

export const cierreDe = ([fila]) => (fila ? { category: fila.category, by: fila.author_name, at: fila.closed_at } : null);
