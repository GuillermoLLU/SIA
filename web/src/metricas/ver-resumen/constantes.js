export const PARTES = [
  ['asig', 'Asignada', [1, 2], 'En Asignada: sin tocar o devueltas a la cola.'],
  ['prov', 'Pendiente (proveedor)', [3], 'En Pendiente por una acción de un tercero (desarrollo, proveedor…).'],
  ['cli', 'Pendiente (cliente)', [4], 'En Pendiente por una acción o respuesta del centro o del cliente.'],
  ['curso', 'En curso', [0], 'Alguien está trabajando en ellas.'],
  ['otro', 'Pendiente (otro motivo)', [5], 'En Pendiente con otro motivo o sin motivo informado.'],
].map(([cls, label, sits, tip]) => ({ cls, label, sits, tip, f: sits.map((k) => `sit:${k}`).join('|') }));
export const NOTA_DEL_IDMTTR = 'IDMTTR, el impacto en el MTTR de estas incidencias abiertas: la suma de (su edad − MTTR) / N, con el MTTR del conjunto = (TTR de las resueltas + edad de las abiertas) / N y N = resueltas + abiertas (todo lo cargado, con los filtros de arriba). Positivo, lo suben; negativo, lo bajan.';
export const NOTA_DEL_IQA = 'De las auditadas, el % con calidad 3 o 4 (sobre 4: la nota mínima de técnica, proceso y comunicación). Aún sin datos: la nota del agente de calidad (tarea #55) no llega a SIA.';
export const OBJETIVO_DE_MTTR = 69 * 60;
export const FLECHAS = { up: '▲', down: '▼', eq: '=' };
export const AYUDA_DE_REABIERTAS = 'Volvieron de Resuelta a abierta: la resolución no le sirvió al centro.';
export const AYUDA_DE_A_VIGILAR = 'Dentro de lo de la corona (lo abierto ahora que se abrió hasta el final del periodo); se solapan. Clic en una para filtrar.';
export const AL_BACKLOG = { tab: 'backlog', label: 'Backlog' };
