import { fileURLToPath } from 'node:url';

export const INDEX = fileURLToPath(new URL('../../../../index.html', import.meta.url));
export const SKILLS = [
  { id: 'knowledge-add', label: 'Nutrir <b>', description: 'Guarda entradas', category: 'data' },
  { id: 'jira-access', label: 'Jira', description: 'Petición', category: '' },
  { id: 'faq', label: 'FAQ', description: '', category: 'system' },
];
export const SIN_CHAT = 'Abre un chat primero para poder aplicar una skill.';
export const SIN_SKILLS = 'No hay skills en tu base de conocimiento.';
export const FALTA = 'Describe la funcionalidad que buscas.';
export const LARGA = 'La descripción admite como mucho 2000 caracteres.';
export const ORDEN_JIRA = 'Ejecuta la skill jira-access: lee skills/jira-access/SKILL.md y sigue sus instrucciones estrictamente.';
