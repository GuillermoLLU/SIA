export const ESTADOS = [
  ['asig', 'Asignada', [1, 2], 'En Asignada: sin tocar o devueltas a la cola.'],
  ['prov', 'Pendiente (proveedor)', [3], 'En Pendiente por una acción de un tercero (desarrollo, proveedor…).'],
  ['cli', 'Pendiente (cliente)', [4], 'En Pendiente por una acción o respuesta del centro o del cliente.'],
  ['curso', 'En curso', [0], 'Alguien está trabajando en ellas.'],
  ['otro', 'Pendiente (otro motivo)', [5], 'En Pendiente con otro motivo o sin motivo informado.'],
  ['res', 'Resueltas', [6], 'Resueltas o cerradas en el periodo.'],
].map(([cls, label, sits, tip]) => ({ cls, label, sits, tip, f: sits.map((k) => `sit:${k}`).join('|') }));
