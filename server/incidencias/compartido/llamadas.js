// Lo que las relaciones piden a la base con sus funciones de siempre: notas y traspasos, uno detrás de otro.
export const notaInterna = (id, etiqueta, texto) => ['platform_add_issue_note', { p_issue: id, p_body: texto, p_visibility: 'internal', p_tag: etiqueta }];

export const titularDe = (cogidas, id) => cogidas.find((cogida) => cogida.issue_id === id) ?? null;

export const quienTiene = (cogidas, id) => titularDe(cogidas, id)?.user_id ?? null;

const coger = (id, tiene, origen) => (tiene ? ['platform_take_issue', { p_issue: id, p_origin: origen }] : ['platform_claim_next_issue', { p_candidates: [id] }]);

// Para dársela a otra persona hay que tenerla: si no es de quien llama, primero la coge.
export const pasosParaPasar = (id, { a, yo, tiene, motivo, origen }) => {
  if (tiene === a) return [];
  const cogerla = tiene === yo ? [] : [coger(id, tiene, origen)];
  return a === yo ? cogerla : [...cogerla, ['platform_transfer_issue', { p_issue: id, p_to: a, p_comment: motivo, p_origin: origen }]];
};
