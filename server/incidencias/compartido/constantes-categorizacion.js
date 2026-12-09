// Los campos de Remedy de la categorización de producto (tres niveles y su nombre) y de la operacional, que es una sola
// categoría y Remedy guarda en su nivel 3
export const CAMPOS_DE_PRODUCTO = ['Product Categorization Tier 1', 'Product Categorization Tier 2', 'Product Categorization Tier 3', 'Product Name'];
export const CAMPOS_OPERACIONALES = ['Categorization Tier 3'];
export const ETIQUETAS_DE_PRODUCTO = ['Producto · nivel 1', 'Producto · nivel 2', 'Producto · nivel 3', 'Nombre de producto'];
export const ETIQUETAS_OPERACIONALES = ['Categoría operacional'];
export const TITULO = 'Título';
// el resumen de Remedy, como en Helix
export const MAX_RESUMEN = 100;
// el título es lo que va tras « - » en el resumen
export const SEPARADOR = ' - ';
// las categorías operacionales de petición solo valen en un ticket de petición de servicio (contexto SIA del
// conocimiento, «Categorías operacionales de petición en Remedy»; la web las tiene con lo que significan)
export const TIPOS_DE_PETICION = new Set(['User Service Request']);
export const CATEGORIAS_DE_PETICION = new Set(['TAREA PROGRAMADA', 'USUARIOS', 'POS.ALMACENAMIENTO', 'MAESTROS', 'CANCEL Y CIERRES', 'SOPORTE FUNCIONAL', 'OTRAS SOLICITUDES']);
// El nombre de producto, de momento simulado: GESTION, con cualquier producto (hasta leerlo de Remedy; el Remedy falso
// lo acepta igual)
export const NOMBRE_DE_PRODUCTO_SIMULADO = 'GESTION';
export const SIN_CATEGORIZACION = { product: ['', '', ''], productName: '', operational: '' };
// los catálogos apenas cambian: se leen de Remedy una vez por hora y conexión
export const CATALOGOS_CADA_MS = 60 * 60_000;
// BUG DEL SISTEMA solo la pone SIA al escalar a un N3 (con la etiqueta ITD); ya puesta, no se cambia
export const BUG_A_MANO = 'BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3 (con la etiqueta ITD).';
export const BUG_FIJO = 'Es un bug escalado (BUG DEL SISTEMA): su categoría operacional no se cambia a mano.';
// el bug del sistema: solo el de una escalada a un N3, que lleva la etiqueta ITD
export const ETIQUETA_N3 = 'ITD';
export const BUG_DEL_SISTEMA = 'BUG DEL SISTEMA';
