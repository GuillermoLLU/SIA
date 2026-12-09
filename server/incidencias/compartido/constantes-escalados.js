// Las notas que solo deja SIA al escalar: crear un escalado y unirla (o vincularla) a uno que ya existe
export const NUEVO_ESCALADO = 'NUEVO ESCALADO';
export const ACTUALIZAR_ESCALADO = 'ACTUALIZAR ESCALADO';
// escalada, en Remedy: Pendiente de proveedor externo
export const PENDIENTE = 'Pending';
export const DE_PROVEEDOR = 'Third Party Vendor Action Reqd';
// lo que admite el número de proveedor en Remedy
export const MAX_PROVEEDOR = 50;
// para vincular hace falta su análisis (de las notas del método); si falta, se dice y no se vincula
export const NOTAS_PARA_VINCULAR = ['analysis'];
// se vincula lo que se está trabajando o ya espera (a un tercero o al centro); no lo resuelto
export const VINCULABLES = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);
// una incidencia de Remedy (unir a una INC) ya acabada
export const ACABADAS_EN_REMEDY = new Map([['RESOLVED', 'Resuelta'], ['CLOSED', 'Cerrada'], ['CANCELLED', 'Cancelada']]);
// escalada a un N3 (desarrollo): la etiqueta que lo dice y, si no es una petición, bug del sistema
export const NIVEL_N3 = 'N3';
export const ETIQUETA_N3 = 'ITD';
export const BUG_DEL_SISTEMA = 'BUG DEL SISTEMA';
// el nombre de producto que lleva un bug escalado a un N3 (el simulado del catálogo: GESTION)
export const NOMBRE_DE_PRODUCTO_SIMULADO = 'GESTION';
// un ticket de petición de servicio: a un N3 va sin bug del sistema
export const TIPOS_DE_PETICION = new Set(['User Service Request']);
// la nota de antecedentes del método (la de la pestaña Relaciones), que al escalar lleva lo buscado en Jira
export const ANTECEDENTES = 'ANTECEDENTES';
// la línea de lo buscado en Jira al escalar, en la nota [ANTECEDENTES]
export const LINEA_DE_JIRA = 'Antecedentes en Jira (al escalar):';
// el ticket al que se une, como lo escribe el técnico: de Jira (PROYECTO-número) o una incidencia de Remedy
export const CLAVE_DE_JIRA = /^[A-Z][A-Z0-9]*-\d+$/;
export const INCIDENCIA_DE_REMEDY = /^INC\d{12}$/;
export const PREFIJO_DEL_TICKET = /\b[A-Z]{2,6}\s*:\s*/g;
// reabrir un escalado: la transición que se llama así o la que va a un estado abierto
export const REABRIR = /reab|reopen/i;
export const NOMBRE_ABIERTO = /abiert|open|backlog|cartera|to do|pendiente/i;
// el aviso al centro al escalar (nuevo) o al unirla a uno que ya existe (actualizar), en su idioma
export const AVISO = {
  es: {
    nuevo: (id, a) => `Hemos trasladado la incidencia ${id} al equipo responsable${a ? ` (${a})` : ''} para que la revise. Queda pendiente de su respuesta: os avisaremos en cuanto haya novedades.`,
    actualizar: (id, clave) => `La incidencia ${id} es el mismo problema que ya está revisando el equipo responsable${clave ? ` (referencia ${clave})` : ''}. La hemos unido a ese seguimiento y queda pendiente de su respuesta: os avisaremos en cuanto haya novedades.`,
  },
  en: {
    nuevo: (id, a) => `We have passed incident ${id} on to the responsible team${a ? ` (${a})` : ''} for review. It is now pending their response: we will let you know as soon as there is any news.`,
    actualizar: (id, clave) => `Incident ${id} is the same problem that the responsible team is already looking into${clave ? ` (reference ${clave})` : ''}. We have linked it to that follow-up and it is now pending their response: we will let you know as soon as there is any news.`,
  },
};
