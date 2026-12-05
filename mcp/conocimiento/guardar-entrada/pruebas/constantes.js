export const ENTRADA = { context_id: 70, content: 'a'.repeat(60), source_type: 'file' };
export const LARGA = { ...ENTRADA, content: 'a'.repeat(501) };
export const PRIMERO = LARGA.content.slice(0, 500);
