export const entradasDe = (cuantas) => Array.from({ length: cuantas }, (_, i) => ({ id: i + 1, context_id: 70, content: `e${i}`, source_type: 'file', created_at: '2026-01-01' }));
