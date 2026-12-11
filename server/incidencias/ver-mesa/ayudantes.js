import { jiraOf } from '../../shared/personal-config.js';
import { breve } from '../compartido/breve.js';
import { EN_CURSO, MAX_EN_CURSO, SEMANAS } from './constantes.js';

export const desdeHace = (ahora) => new Date(ahora.getTime() - SEMANAS * 7 * 86_400_000).toISOString();

export const siguiente = (issues, libres) => {
  const issue = issues.find((candidata) => candidata.id === libres[0]);
  return issue ? breve(issue) : null;
};

export const puedeCoger = (mesa) => mesa.filter((issue) => EN_CURSO.has(issue.status)).length < MAX_EN_CURSO;

// la del Jira que se usa: con el Sandbox encendido, el falso
export const urlDeJira = (config) => jiraOf(config).baseUrl;
