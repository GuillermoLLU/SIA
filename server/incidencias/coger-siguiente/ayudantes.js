import { EN_CURSO, MAX_CANDIDATAS, MAX_EN_CURSO } from './constantes.js';

export const puedeCoger = (mesa) => mesa.filter((issue) => EN_CURSO.has(issue.status)).length < MAX_EN_CURSO;

export const candidatasDe = (cola) => cola.slice(0, MAX_CANDIDATAS);
