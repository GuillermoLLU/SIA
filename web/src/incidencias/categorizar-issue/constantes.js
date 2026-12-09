// Los dos grupos de la pestaña, con el campo de cada nivel: la de producto (tres niveles y su nombre) y la operacional,
// una sola categoría
export const GRUPOS = [
  { clave: 'product', titulo: 'Categorización de producto', niveles: ['Nivel 1', 'Nivel 2', 'Nivel 3', 'Nombre de producto'] },
  { clave: 'operational', titulo: 'Categorización operacional', niveles: ['Categoría'] },
];
// Lo que es cada nivel, del conocimiento del equipo (contexto SIA: «Categorización obligatoria de un ticket de Remedy»)
export const PISTAS = {
  product: [
    'Almacén (empiezan por AYS). Si afecta a más de un almacén, va un ticket por almacén.',
    'SGA físico. Si afecta a más de un SGA físico, los niveles 2 y 3 van en blanco.',
    'Sistema. Solo si se sabe a ciencia cierta; si afecta a más de un sistema, solo el producto.',
    'Producto: Gestión, Electromecánico, PLC… No se deja en blanco: un bug del sistema va como PLC o como Gestión según su origen.',
  ],
  operational: ['El diagnóstico de la causa. El de la apertura puede ser erróneo: al resolver, revísala y pon la del diagnóstico final.'],
};
// El tipo del ticket en Remedy (Service Type), dicho en español
export const TIPOS_DE_TICKET = {
  'User Service Restoration': 'Incidencia · restauración del servicio de usuario',
  'User Service Request': 'Petición de servicio de usuario',
  'Infrastructure Restoration': 'Incidencia · restauración de infraestructura',
  'Infrastructure Event': 'Evento de infraestructura',
};
export const SIN_TIPO = 'Sin tipo en Remedy';
export const OTRAS = 'Otras';
export const NO_DISPONIBLE = 'No disponible para este ticket';
export const SIN_OPCIONES = 'Sin opciones en el catálogo';
export const ELIGE = 'Elige…';
export const GUARDADA = 'Título y categorización guardados en Remedy.';
export const CAMPO = /^cat:(product|operational):(\d)$/;
export const PANEL = '[data-wpanel="categorization"]';
export const FORMULARIO = '[data-cat-form]';
// BUG DEL SISTEMA no se elige a mano (el bridge lo rechaza): la pone SIA al escalar a un N3 o al unirla a su escalado
export const BUG_DEL_SISTEMA = 'BUG DEL SISTEMA';
export const BUG_PUESTO = 'La puso SIA al escalar a un N3 o al unirla a su escalado: no se cambia a mano.';
export const BUG_SIN_ESCALAR = 'Un bug del sistema necesita estar escalado a un N3 (etiqueta ITD y su ticket en el número de proveedor): lo pone SIA al escalar. Elige otra.';
