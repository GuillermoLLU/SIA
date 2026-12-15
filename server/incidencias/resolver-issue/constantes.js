export const OBLIGATORIOS = [['category', 'Categoría de cierre'], ['note', 'Nota interna de resolución'], ['what', '¿Qué ha ocurrido?'], ['how', '¿Cómo se ha resuelto?'], ['prevent', '¿Qué se hará para que no se repita?']];
export const FALTA_EL_MOTIVO = 'Falta: Por qué no se analizó';
export const SIN_ANALIZAR = 'NO ANALIZADA';
export const TABLA_DE_CIERRES = 'CREATE TABLE IF NOT EXISTS resolved_categories (issue_id TEXT NOT NULL PRIMARY KEY, category TEXT NOT NULL, user_id TEXT NOT NULL, at TEXT NOT NULL)';
