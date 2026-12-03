const TELEFONO = String.raw`\+?\d[\d\s().-]{3,}\d(?:\s?x\s?\d+)?`;
export const TELEFONO_DELANTE = new RegExp(`^\\s*(${TELEFONO})(?=\\s|$)`);
export const TELEFONO_ENTERO = new RegExp(`^${TELEFONO}$`);
export const MIN_CIFRAS = 5;
export const MIN_CIFRAS_PARA_BUSCAR = 4;
export const ESPERA_AL_ESCRIBIR_MS = 180;
export const RECIENTES = 6;
export const LLAMADAS = { CALLOK: true, CALLKO: false };
export const CRITICIDADES = { CRITICAL: 'Crítica', HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baja' };
export const ESTADOS = { ASSIGNED: 'Asignada', IN_PROGRESS: 'En curso', PENDING: 'Pendiente', RESOLVED: 'Resuelta', Assigned: 'Asignada', 'In Progress': 'En curso', Pending: 'Pendiente', Resolved: 'Resuelta', Closed: 'Cerrada', Cancelled: 'Cancelada' };
export const ETIQUETAS = {
  'SITUACION INICIAL': 'Situación inicial',
  ANTECEDENTES: 'Antecedentes',
  ANALISIS: 'Análisis',
  DIAGNOSTICO: 'Diagnóstico',
  ACT: 'Actuación',
  INF: 'Información',
  ESCALADO: 'Escalado',
  SERVREST: 'Servicio restablecido',
  RESOLUCION: 'Resolución',
  CALLOK: 'Llamada atendida',
  CALLKO: 'Llamada sin respuesta',
  RESOLUTION: 'Resolución',
  REAP: 'Reapertura',
  TOOLS: 'Herramientas',
  'MAJOR INCIDENT': 'Incidente mayor',
};
export const VISIBILIDADES = { private: 'Privada', internal: 'Interna', public: 'Pública' };
export const FALTA_EL_TELEFONO = 'Falta: el teléfono.';
export const FALTA_LO_HABLADO = 'Falta: lo que se habló.';
export const NO_ES_UN_TELEFONO = 'Ese teléfono no parece un número.';
export const NO_SE_GUARDO = 'No se ha guardado la llamada: ';
export const SIN_RESPUESTA = 'No responden.';
export const ENLACE_WEB = /^https?:\/\//i;
export const BUSCADOR = '[data-incoming-q]';
export const PLEGABLE = { 'data-note-fold': '', role: 'button', tabindex: '0', 'aria-expanded': 'false' };
export const FLECHAS = { ArrowDown: 1, ArrowUp: -1 };
