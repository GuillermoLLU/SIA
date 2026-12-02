import { z } from 'zod';
import { ID } from '../compartido/constantes.js';

export const NOMBRE = 'ingest_knowledge';
export const DESCRIPCION = 'Guarda una entry de conocimiento en la base compartida del equipo (la trocea y vectoriza automáticamente). '
  + 'REGLA INNEGOCIABLE: está PROHIBIDO llamar a esta tool sin que el usuario haya confirmado explícitamente, en este mismo turno, (a) el texto exacto de la entry y (b) el contexto destino. El contexto se pregunta SIEMPRE, nunca se infiere.';
export const PARAMETROS = {
  context_id: ID.describe('ID del contexto destino (ver list_contexts)'),
  content: z.string().trim().min(50).max(50_000).describe('Texto de la entry: autocontenido, 200-1000 caracteres idealmente'),
  source_type: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/).default('conversation').describe("Origen: 'conversation' (por defecto) o 'file'"),
};
export const PREFIJO = 'passage';
export const AUTOR = { source_agent: 'sia', created_by: 'sia' };
export const LARGO = 500;
export const SOLAPE = 75;
export const MAX_SIN_PAREJA = 0xffff;
export const CORTES = ['\n\n', '. ', ' '];
