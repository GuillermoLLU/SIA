// Las categorías operacionales que tiene el catálogo de Remedy (nivel 3; los
// niveles 1 y 2 van vacíos, como en las incidencias del equipo), además de las
// que traigan las incidencias cargadas: así el desplegable de SIA las ofrece
// todas aunque la foto no las use. Son las del conocimiento del equipo
// (contexto SIA, «Categorías operacionales de incidencia/petición en Remedy»).
export const OPERATIONAL_CATEGORIES = [
  // de incidencia
  'ALMACENAMIENTO', 'BBDD', 'BUG DEL SISTEMA', 'COMUNICACIONES', 'DATOS MAESTROS', 'ERROR CONFIGURACION', 'ERROR OPERATIVA',
  'SGE', 'TEC', 'LEX', 'CIS', 'TECAD', 'HOST', 'INTEGRACION DE SISTEMAS', 'NO ANALIZADA', 'INCIDENCIA NO DETECTADA',
  'INTERVENCION NO AVISADA', 'MANTENIMIENTO', 'MEJORA FUNCIONAL', 'PLATAFORMA CLIENTE', 'RESOLUCION PREVIA INCORRECTA', 'SERVIDOR',
  // de petición
  'TAREA PROGRAMADA', 'USUARIOS', 'POS.ALMACENAMIENTO', 'MAESTROS', 'CANCEL Y CIERRES', 'SOPORTE FUNCIONAL', 'OTRAS SOLICITUDES',
];
