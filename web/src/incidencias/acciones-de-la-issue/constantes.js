export const MAS = '[data-more]';
export const MAS_ABIERTO = '[data-more][aria-expanded="true"]';
export const MENU = '.iss-more';
export const ACCION = '[data-act]';
export const NOMBRE = { call: 'Llamada', contact: 'Contactar con el centro', reassign: 'Reasignar', warroom: 'Abrir WAR-ROOM', split: 'Dividir la issue', transfer: 'Traspasar', release: 'Devolver a la cola' };
export const DE_HABLAR_CON_EL_CENTRO = ['call', 'contact'];
export const PRINCIPALES = ['resolve', 'escalate'];
export const GRUPOS_DEL_MENU = [DE_HABLAR_CON_EL_CENTRO, ['warroom'], ['split'], ['transfer', 'release']];
export const BOTON_PRINCIPAL = {
  resolve: '<button class="lab-btn primary" data-act="resolve">Resolver</button>',
  escalate: '<button class="lab-btn" data-act="escalate">Escalar</button>',
};
export const ESCALADA = 'Pendiente de un tercero: resolver, escalar o devolverla no tiene sentido hasta que responda';
export const MOTIVO = {
  NO_FURTHER_ACTION_REQUIRED: 'Sin más acción', ESCALATED_ACCORDING_TO_PROCEDURE: 'Escalada',
  THIRD_PARTY_VENDOR_ACTION_REQD: 'Proveedor', CLIENT_ACTION_REQUIRED: 'Cliente',
  CUSTOMER_FOLLOW_UP_REQUIRED: 'Seguimiento del cliente', REQUEST_SSGG: 'SSGG', PURCHASE_ORDER_APPROVAL: 'Aprobación de pedido',
  BAD_ASSIGNMENT: 'Mal asignada', SUPPLIER_DELIVERY: 'Entrega de proveedor', VERIFY_SOLUTION: 'Verificar solución',
  LOCAL_SITE_ACTION_REQUIRED: 'Centro',
};
export const TERCERO = {
  THIRD_PARTY_VENDOR_ACTION_REQD: 'Proveedor', SUPPLIER_DELIVERY: 'Proveedor',
  CLIENT_ACTION_REQUIRED: 'Cliente', CUSTOMER_FOLLOW_UP_REQUIRED: 'Cliente',
  REQUEST_SSGG: 'SSGG', LOCAL_SITE_ACTION_REQUIRED: 'Centro',
};
