export const BASE = Date.UTC(2026, 0, 1);

export const H = 60;

export const D = 1440;

export const NOW = 10000;

export const NONE = { thesc: -1, tesc: -1, tcr: -1, tescr: -1, bad: false, jiraOpen: false, early: false, misrouted: false, discarded: false, moved: false, routes: [] };

export const AUDITORIA_ESCALADA = '2026-03-01 10:10:00.000 - ana - Status_Reason:  → Third Party Vendor Action Reqd';

export const EXAMPLES = [
  ['Ruta / etiqueta de pedidos (aviso automático TEC)', 'INCIDENCIA RUTA Y/O ETIQUETA: pedido 1'],
  ['Etiquetas e impresión', 'no imprime la etiqueta'],
  ['Permisos, usuarios y accesos', 'alta usuario sin permisos'],
  ['Rechazos y recirculación', 'rechazos en la inducción'],
  ['Automatismo parado o bloqueado', 'la grúa no arranca'],
  ['Estados de pedido y discrepancias', 'discrepancia de estados de pedido'],
  ['Cancelar / anular / retroceder', 'cancelar pedido'],
  ['OT y cierres', 'no se puede cerrar la OT'],
  ['Contenedores, bultos y puestos', 'contenedor sin destino'],
  ['SKU, maestros e imágenes', 'imagen del SKU incorrecta'],
  ['Stock e inventario', 'unidades de stock mal'],
  ['RFID', 'lectura RFID fallida'],
  ['Caídas, lentitud y errores generales', 'lentitud en la aplicación'],
  ['Comunicaciones y red', 'sin conexión de red'],
  ['Configuración', 'activar tabla de reparto'],
  ['PDA y dispositivos', 'la PDA no enciende'],
  ['Posiciones de almacén', 'posición sin ubicación'],
  ['Transporte y expedición', 'expedición sin transportista'],
  ['Entradas y recepción', 'recepción de material'],
  ['Packing y empaquetado', 'mesa de packing sin papel'],
  ['Picking, sorting y reparto', 'oleada de picking perdida'],
  ['Base de datos', 'bloqueo DB2'],
  ['Tienda (sorter, probadores, tienda-CD)', 'probadores sin servicio'],
  ['Pedidos (pausados, custom, reprocesar)', 'pedido pausado'],
  ['Devoluciones', 'devolución no procesada'],
  ['Despliegues, versiones y migraciones', 'nueva versión del launcher'],
];

export const SIN_JIRA = { tickets: new Map(), jira: null };
