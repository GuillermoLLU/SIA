export const RESUMEN = /^(\d{6})\s+(?:(?:cr[ií]tic[ao]|critical|alta|high|m[eé]dia|medium|baja|baixa|low)\b\s*)?/i;
export const CAMBIO_DE_ESTADO = /^(\S+ \S+) - .*? - Status: (.*?) → (.*)$/;
export const MAX_NOTAS = 120;
export const MAX_AUTOMATICA = 1000;
export const MAX_DEL_METODO = 20_000;
export const MOVIMIENTO = /^(Status_Reason|Status|Assignee):\s?(.*?)\s→\s?(.*)$/;
// en una sola escritura de Remedy, primero el responsable, después el estado y por último su motivo
export const ORDEN_DEL_INSTANTE = { Assignee: 0, Status: 1, Status_Reason: 2 };
