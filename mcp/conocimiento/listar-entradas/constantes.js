import { ID } from '../compartido/constantes.js';

export const NOMBRE = 'list_entries';
export const DESCRIPCION = 'Lista las entries de un contexto de la base de conocimiento (id, contenido, origen, fecha). '
  + 'Útil para inventariar o auditar el conocimiento existente.';
export const PARAMETROS = { context_id: ID.describe('ID del contexto (ver list_contexts)') };
export const COLUMNAS = 'id, content, source_type, created_at';
export const FILAS_POR_TANDA = 1000;
