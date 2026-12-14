export const PETICION = 'USER_SERVICE_REQUEST';
export const SIN_ANALIZAR = 'NO ANALIZADA';
export const CATEGORIAS_DE_CIERRE = {
  incidencia: ['ALMACENAMIENTO', 'BBDD', 'BUG DEL SISTEMA', 'CIS', 'COMUNICACIONES', 'CONSULTA GENERICA', 'DATOS MAESTROS', 'ERROR CONFIGURACION', 'ERROR OPERATIVA', 'HOST',
    'INCIDENCIA NO DETECTADA', 'INTEGRACION DE SISTEMAS', 'INTERV. NO AVISADA CENTRO', 'INTERV. NO AVISADA PROVEEDOR', 'INTERV. NO AVISADA SISTEMAS', 'LEX', 'MANTENIMIENTO',
    'MEJORA FUNCIONAL', SIN_ANALIZAR, 'PLATAFORMA CLIENTE', 'RESOLUCION PREVIA INCORRECTA', 'SERVIDOR', 'SGE', 'TEC'],
  peticion: ['CANCEL Y CIERRES', 'CONSULTA GENERICA', 'MAESTROS', 'OTRAS SOLICITUDES', 'POS. ALMACENAMIENTO', 'SOPORTE FUNCIONAL', 'TAREA PROGRAMADA', 'USUARIOS'],
};
export const MOTIVOS_SIN_ANALIZAR = [
  { id: 'sin-logs', label: 'Al ir a analizar ya no había logs' },
  { id: 'sin-trazas', label: 'No hay trazas en los logs y ya no se reproduce' },
];
export const CATEGORIA_FUERA = 'Esa categoría no está en la lista de este ticket.';
export const MOTIVO_FUERA = 'Ese motivo no está en la lista.';
