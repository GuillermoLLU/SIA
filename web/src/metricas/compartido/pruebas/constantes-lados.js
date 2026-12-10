export const POR_CABEZA = { perHead: () => true, heads: (k) => [new Set([1, 2, 3]), new Set()][k] };
export const SIN_POR_CABEZA = { perHead: () => false, heads: () => new Set([1, 2]) };
export const EMPRESA_Y_PERSONA = { perHead: () => true, heads: (k) => [new Set([1, 2, 3]), new Set([7])][k], NAMES: () => ['Indra', 'Ana'], S: { sides: [{ company: 0 }, { people: new Set([7]) }] } };
export const SIN_PERSONAS_EN_UN_LADO = { perHead: () => true, heads: (k) => [new Set([1, 2]), new Set()][k], NAMES: () => ['Ana', 'Luis'], S: { sides: [{ people: new Set([1]) }, { people: new Set([2]) }] } };
export const EMPRESAS_SOLAS = { perHead: () => false, heads: () => new Set([1, 2]), NAMES: () => ['Indra', 'T-Systems'], S: { sides: [{ company: 0 }, { company: 1 }] } };
export const LISTAS = [[1, 2, 3, 4, 5, 6], [7, 8, 9], [10]];
export const FUERA_Y_PERSONA = { perHead: () => true, heads: (k) => [new Set([1]), new Set([7])][k], NAMES: () => ['Fuera', 'Ana'], S: { sides: [{ company: 2 }, { people: new Set([7]) }] } };
