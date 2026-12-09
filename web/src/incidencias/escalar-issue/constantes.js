export const FEED = 6;
export const ULTIMO = 5;
export const PASOS = [
  { n: 1, title: 'Coincidencias' },
  { n: 2, title: 'A quién' },
  { n: 3, title: 'Motivo' },
  { n: 4, title: 'Requisitos' },
  { n: 5, title: 'Resumen' },
  { n: FEED, title: 'Actualizar escalado' },
];
export const FLUJOS = { link: [1, FEED], escalate: [1, 2, 3, 4, 5] };
export const PRIORIDADES_JIRA = [
  { id: 'BLOCKER', label: 'Bloqueo', when: 'Bug repetitivo, más de 10.000 uds. afectadas o mayor incidente' },
  { id: 'CRITICAL', label: 'Crítico', when: 'Bloqueos o bugs que dejan el módulo inoperativo' },
  { id: 'HIGH', label: 'Muy importante', when: 'Otros fallos que afectan a la producción' },
  { id: 'MEDIUM', label: 'Importante', when: 'El resto de bugs que llegan como incidencia' },
];
export const JIRA = /^[A-Z][A-Z0-9]*-\d+$/;
export const REMEDY = /^INC\d{12}$/;
export const PREFIJO = /\b[A-Z]{2,6}\s*:\s*/g;
export const SEPARADORES = /[\s,;|]+/;
export const MINIMOS_DE_DESARROLLO = [
  { key: 'form', title: 'Formulario de SIGLO', text: 'Con el análisis y las evidencias.', required: true },
  { key: 'chat', title: 'Chat N3', text: 'Si has llamado: con desarrollo, el responsable técnico y la referencia N3.', required: false },
  { key: 'logs', title: 'Logs', text: 'Copiados a soporteSGA.', required: true },
];
export const GRUPOS = [
  { titulo: 'N3 por SIGLO', plano: true },
  { titulo: 'N2 por IOP', plano: true },
  { titulo: 'Otros canales', plano: false },
];
export const FUERA_DEL_MAPA = { id: 'other', name: 'Otro equipo, fuera del mapa' };
export const PLENO = { reason: 400, sent: 400, comment: 250 };
export const MUY_CORTA = 0.15;
export const CORTA = 0.45;
export const NIVELES = { low: 'Muy corta', mid: 'Corta', good: 'Bien', ok: 'Completa' };
export const LISTAS = { linked: '.iss-esc-open', dest: '[data-rstep="2"] .rv-text', mins: '[data-mins-box]' };
export const FASES_DEL_BORRADOR = ['Leyendo todo lo que has escrito', 'Formateando y mejorando el texto', 'Preparando el borrador del escalado'];
export const UNIFICAR = 'Unificando archivos';
export const FASES_AL_UNIR = ['Comentando en el escalado', 'Registrando en Remedy'];
export const FASES_AL_ESCALAR = ['Creando el escalado', 'Registrando en Remedy'];
// una Resuelta, escalada por la causa raíz, no queda pendiente ni se avisa al centro
export const AL_CENTRO_Y_PENDIENTE = ['Avisando al centro', 'Pasando a Pendiente (proveedor)'];
export const ETIQUETA = /\[imagen(\d+)\]/g;
export const DATO_DE_FICHA = /^\[imagen(\d+)\]$/;
export const FORMULARIO = '[data-act-form="escalate"]';
export const AUTOGUARDADO_MS = 800;
export const BUSQUEDA_MS = 1800;
export const LLEGADA_MS = 450;
export const DETALLE_MS = 250;
export const CIERRE_MS = 400;
export const COPIADO_MS = 1500;
export const GIF_VACIO = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
export const SE_GUARDA_SOLO = 'El borrador se guarda solo mientras escribes';
export const CON_AYUDA = 'Se lanzaría un comando al chat para completar las notas del método.';
export const AYUDA_DEL_DESTINO = 'Se abriría el chat de la incidencia para que la IA te ayude a elegir el destino.';
export const NO_SE_COPIA = 'No se ha podido copiar: selecciónalo y cópialo a mano.';
