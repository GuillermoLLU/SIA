export const POR_CABEZA = { perHead: () => true, heads: (k) => [new Set([1, 2, 3]), new Set()][k] };
export const SIN_POR_CABEZA = { perHead: () => false, heads: () => new Set([1, 2]) };
