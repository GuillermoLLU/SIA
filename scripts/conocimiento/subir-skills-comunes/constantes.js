import { fileURLToPath } from 'node:url';

export const SKILLS_COMUNES = fileURLToPath(new URL('../../../skills/common/', import.meta.url));
export const FICHA = 'SKILL.md';
export const DIRECCION = /^https:\/\/[a-z0-9.-]{1,253}(?::\d{1,5})?\/?$/;
export const CLAVE = /^[\x21-\x7e]{1,1000}$/;
