import { z } from 'zod';

export const NOMBRE = 'search_knowledge';
export const DESCRIPCION = 'Busca en la base de conocimiento del proyecto (RAG vectorial compartido del equipo). '
  + 'Úsala SIEMPRE antes de responder preguntas sobre el proyecto, sus decisiones, procesos o tecnología.';
export const PARAMETROS = {
  query: z.string().trim().min(1).max(2000).describe('Pregunta o tema a buscar, en lenguaje natural'),
  top_k: z.number().int().min(1).max(20).default(5).describe('Máximo de fragmentos (por defecto 5)'),
};
export const PREFIJO = 'query';
export const UMBRAL = 0.7;
