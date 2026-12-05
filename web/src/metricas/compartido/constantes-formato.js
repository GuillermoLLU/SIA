export const CIFRAS = new Intl.NumberFormat('es-ES');
export const CIFRAS_CON_UNA = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
export const HORAS = [0, 1].map((decimales) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: decimales }));
export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const DIAS_DE_LA_SEMANA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
export const EN_ESPANOL = {
  CLOSED: 'Cerrada', RESOLVED: 'Resuelta', ASSIGNED: 'Asignada', PENDING: 'Pendiente', IN_PROGRESS: 'En curso', CANCELLED: 'Cancelada',
  CRITICAL: 'Crítica', HIGH: 'Alta', MEDIUM: 'Media', LOW: 'Baja',
  USER_SERVICE_RESTORATION: 'Restauración de servicio (usuario)', USER_SERVICE_REQUEST: 'Petición de usuario',
  INFRASTRUCTURE_EVENT: 'Evento de infraestructura', INFRASTRUCTURE_RESTORATION: 'Restauración de infraestructura',
};
