export const QUIEN_LA_VE = {
  private: { nombre: 'Privada', para: 'Solo tú' },
  internal: { nombre: 'Interna', para: 'El equipo' },
  public: { nombre: 'Pública', para: 'También el centro' },
};
// las que se escriben a mano desde la barra de Seguimiento (el bridge valida las mismas); incidente mayor y servicio
// restablecido, solo en una crítica
export const ETIQUETAS_DEL_METODO = [
  { code: 'SITUACION INICIAL', label: 'Situación inicial' },
  { code: 'MAJOR INCIDENT', label: 'Incidente mayor', critica: true },
  { code: 'ANALISIS', label: 'Análisis' },
  { code: 'DIAGNOSTICO', label: 'Diagnóstico' },
  { code: 'ACT', label: 'Actualización' },
  { code: 'INF', label: 'Información' },
  { code: 'SERVREST', label: 'Servicio restablecido', critica: true },
];
// las que deja solo SIA al hacer lo suyo: no se escriben a mano, pero se leen con su nombre
export const ETIQUETAS_DE_SIA = {
  RECURRENCIA: 'Recurrencia',
  ANTECEDENTES: 'Antecedentes',
  ESCALADO: 'Escalado',
  'ACTUALIZAR ESCALADO': 'Actualizar escalado',
  'NUEVO ESCALADO': 'Nuevo escalado',
  RESOLUCION: 'Resolución',
};
const TELEFONO = String.raw`\+?\d[\d\s().-]{3,}\d(?:\s?x\s?\d+)?`;
export const TELEFONO_DELANTE = new RegExp(`^\\s*(${TELEFONO})(?=\\s|$)`);
export const LLAMADAS = { CALLOK: true, CALLKO: false };
export const ESTADO = { ASSIGNED: 'Asignada', IN_PROGRESS: 'En curso', PENDING: 'Pendiente', RESOLVED: 'Resuelta',
  CLOSED: 'Cerrada',
  Assigned: 'Asignada', 'In Progress': 'En curso', Pending: 'Pendiente', Resolved: 'Resuelta', Closed: 'Cerrada', Cancelled: 'Cancelada' };
export const CRITICIDAD = { CRITICAL: 'Crítica', HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baja' };
export const MOTIVO = {
  NO_FURTHER_ACTION_REQUIRED: 'Sin más acción', ESCALATED_ACCORDING_TO_PROCEDURE: 'Escalada',
  THIRD_PARTY_VENDOR_ACTION_REQD: 'Proveedor', CLIENT_ACTION_REQUIRED: 'Cliente',
  CUSTOMER_FOLLOW_UP_REQUIRED: 'Seguimiento del cliente', REQUEST_SSGG: 'SSGG', PURCHASE_ORDER_APPROVAL: 'Aprobación de pedido',
  BAD_ASSIGNMENT: 'Mal asignada', SUPPLIER_DELIVERY: 'Entrega de proveedor', VERIFY_SOLUTION: 'Verificar solución',
  LOCAL_SITE_ACTION_REQUIRED: 'Centro',
};
