export const MOVIMIENTOS = [
  { issue_id: 'INC1', action: 'claimed', actor_name: 'Ana', from_name: null, to_name: 'Ana', happened_at: '2026-10-29T08:00:00+00:00' },
  { issue_id: 'INC1', action: 'transferred', actor_name: 'Ana', from_name: 'Ana', to_name: 'Luis', happened_at: '2026-10-29T09:00:00+00:00' },
  { issue_id: 'INC1', action: 'released', actor_name: 'Luis', from_name: 'Luis', to_name: null, happened_at: '2026-10-29T11:00:00+00:00' },
];
export const NOTAS = [
  { issue_id: 'INC1', id: 7, author_id: 'u1', author_name: 'Ana', kind: 'transfer', body: 'Lleva dos llamadas.', created_at: '2026-10-29T09:00:00.000Z', edited_at: null },
  { issue_id: 'INC1', id: 8, author_id: 'u2', author_name: 'Luis', kind: 'note', body: 'El centro confirma.', created_at: '2026-10-29T10:00:00+00:00', edited_at: '2026-10-29T10:30:00+00:00' },
];
export const CIERRE = [{ category: 'BBDD', author_name: 'Luis Gil', closed_at: '2026-12-15T10:00:00Z' }];
