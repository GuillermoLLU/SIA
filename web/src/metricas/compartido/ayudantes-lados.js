export const porCabeza = (m) => [0, 1].map((k) => (m.perHead() ? m.heads(k).size || 1 : 1));
