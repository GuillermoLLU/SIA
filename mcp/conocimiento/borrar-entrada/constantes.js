import { ID } from '../compartido/constantes.js';

export const NOMBRE = 'delete_entry';
export const DESCRIPCION = 'Elimina una entry de la base de conocimiento (y sus chunks vectorizados). DESTRUCTIVO e irreversible. '
  + 'REGLA: nunca la llames sin que el usuario haya confirmado explícitamente la eliminación de ESA entry.';
export const PARAMETROS = { entry_id: ID.describe('ID de la entry a eliminar') };
