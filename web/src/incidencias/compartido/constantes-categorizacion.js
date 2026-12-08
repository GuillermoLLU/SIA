// Qué significa cada categoría operacional de Remedy, por tipo. Sale del conocimiento del equipo (contexto SIA:
// «Categorías operacionales de incidencia/petición en Remedy»); si cambia allí, se cambia aquí.
export const CATEGORIAS_OPERACIONALES = [
  { tipo: 'Incidencia', categorias: {
    ALMACENAMIENTO: 'Fallo de la cabina de almacenamiento.',
    BBDD: 'La causa original es la propia base de datos: falta de estadísticas, caída del servidor DB2, lentitud injustificada de las consultas…',
    'BUG DEL SISTEMA': 'Fallo de la aplicación SGA que requiere corrección de desarrollo u otros departamentos, o fallo del PLC (el origen coincide con el Producto: Gestión o PLC). También si los logs no bastan para determinar el problema: se escala a desarrollo con el tag OCP_LOGS.',
    COMUNICACIONES: 'La causa es una red de comunicaciones o un elemento físico suyo (switches, AP…).',
    'DATOS MAESTROS': 'Los datos maestros de la BBDD consultada no están bien replicados, faltan o son incoherentes entre sí.',
    'ERROR CONFIGURACION': 'Algún módulo no está configurado correcta o completamente.',
    'ERROR OPERATIVA': 'Mal uso de la aplicación por parte del usuario o desconocimiento de su uso.',
    SGE: 'Falta o error en la información que se necesita recibir de SGE.',
    TEC: 'Falta o error en la información que se necesita recibir de TEC.',
    LEX: 'Falta o error en la información que se necesita recibir de LEX.',
    CIS: 'Falta o error en la información que se necesita recibir de .com (Zara o Cadenas).',
    TECAD: 'Reservada a las autodetecciones de TEC: no debe usarse.',
    HOST: 'Cualquier otro sistema externo (AS400, WC…) que no sea SGE, TEC, TECAD, CIS ni LEX.',
    'INTEGRACION DE SISTEMAS': 'La causa está en los mecanismos intermedios de paso de información: las colas de EAI, algún procesamiento de EAI, un servidor FTP…',
    'NO ANALIZADA': 'Solo si al ir a analizar ya no había logs (solo on-premise, debería tender a cero) o si no hay traza relacionada y ya no es reproducible. Antes, revisa siempre si los logs están en Grafana.',
    'INCIDENCIA NO DETECTADA': 'Se reporta un error, pero al comprobarlo no hay nada que lo corrobore.',
    'INTERVENCION NO AVISADA': 'La provoca una intervención de otro equipo que no se comunicó a Soporte. La variante Centro, también si el centro abre una incidencia durante una intervención de SGA avisada.',
    MANTENIMIENTO: 'Un elemento mecánico o eléctrico que debe resolver el equipo de mantenimiento del centro.',
    'MEJORA FUNCIONAL': 'Petición de una nueva funcionalidad en la aplicación.',
    'PLATAFORMA CLIENTE': 'El problema es del PC de la interfaz de usuario (GUI), o el usuario no puede entrar por causas suyas (contraseña, caducidad de usuario).',
    'RESOLUCION PREVIA INCORRECTA': 'La provoca una incidencia anterior que no se resolvió correctamente.',
    SERVIDOR: 'Fallo del propio servidor de aplicaciones.',
  } },
  { tipo: 'Petición', categorias: {
    'TAREA PROGRAMADA': 'La de por defecto para todas las peticiones y consultas; un ticket de tipo «Tarea Programada» siempre la lleva.',
    USUARIOS: 'Altas de usuario y gestión de accesos: crear usuarios, permisos a aplicaciones o módulos, desbloquear cuentas, credenciales. P. ej. «Usuario bloqueado».',
    'POS.ALMACENAMIENTO': 'Crear, modificar o eliminar posiciones físicas de almacenamiento en MSR. P. ej. «Creación posiciones de almacén».',
    MAESTROS: 'Cambios o altas en la configuración y los datos maestros: parametrización, mesas o estaciones, Wifi, RFID, escáneres, antenas, impresoras de etiquetas… P. ej. «Configurar mesas de packing adicionales».',
    'CANCEL Y CIERRES': 'Acciones puntuales sobre órdenes o tareas en curso: reiniciar o reprocesar pedidos atascados, cancelar POs u OTs, cerrar tareas antiguas, forzar estados. P. ej. «Reiniciar pedidos pendientes de envío».',
    'SOPORTE FUNCIONAL': 'Consultas sobre el uso de las operativas sin cambio técnico: cómo hacer algo, datos o informes, confirmar procedimientos. P. ej. «Consulta sobre estados de pedido en SGE».',
    'OTRAS SOLICITUDES': 'Lo que no encaja en las demás: mejoras funcionales, envío de manuales, información de contactos.',
  } },
];
// las que no deben usarse: se ven, pero no se eligen
export const RETIRADAS = new Set(['TECAD']);
