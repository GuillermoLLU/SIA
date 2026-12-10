import { fold } from '../../ui/html.js';
import { FALTA_DESCRIBIR, MAX_DESCRIPCION, MUY_LARGA, RECIEN_ABIERTA_MS, SIN_CHAT, SIN_SKILLS } from './constantes.js';

export const filtrar = (skills, texto) => {
  const buscado = fold(texto.trim());
  return skills.filter(({ label, description, id, category }) => fold(`${label} ${description} ${id} ${category}`).includes(buscado));
};

export const dentro = (indice, cuantas) => Math.min(Math.max(0, indice), Math.max(0, cuantas - 1));

export const ordenDe = (id) => `Ejecuta la skill ${id}: lee skills/${id}/SKILL.md y sigue sus instrucciones estrictamente.`;

export const ordenDeBuscar = (descripcion) => `Ejecuta la skill skill-finder: lee skills/skill-finder/SKILL.md y sigue sus instrucciones. El usuario busca esta funcionalidad: ${descripcion.trim()}`;

export const avisoDeLaLista = ({ hayChat, skills, casan, texto }) => {
  if (!hayChat) return SIN_CHAT;
  if (!skills.length) return SIN_SKILLS;
  return casan.length ? '' : `Sin resultados para «${texto.trim()}»`;
};

export const recienAbierta = (abiertaEn, ahora) => ahora - abiertaEn < RECIEN_ABIERTA_MS;

export const problemaDeLaDescripcion = ({ descripcion, hayChat }) => {
  if (!hayChat) return SIN_CHAT;
  if (!descripcion.trim()) return FALTA_DESCRIBIR;
  return [...descripcion.trim()].length > MAX_DESCRIPCION ? MUY_LARGA : '';
};
