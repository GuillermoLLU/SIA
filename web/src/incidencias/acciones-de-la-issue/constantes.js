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
export const JIRA_RESUELTO = (clave) => `El Jira ${clave} está resuelto: establece el diagnóstico y resuelve la incidencia, o reábrelo si la solución no convence`;
export const ESCALADA = 'Pendiente de un tercero: escalar o devolverla no tiene sentido hasta que responda; si ya está solucionada, se puede resolver';
export const TERCERO = {
  THIRD_PARTY_VENDOR_ACTION_REQD: 'Proveedor', SUPPLIER_DELIVERY: 'Proveedor',
  CLIENT_ACTION_REQUIRED: 'Cliente', CUSTOMER_FOLLOW_UP_REQUIRED: 'Cliente',
  REQUEST_SSGG: 'SSGG', LOCAL_SITE_ACTION_REQUIRED: 'Centro',
};
