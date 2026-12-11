// a quién espera una Pendiente, por su motivo en Remedy (como lo escribe Remedy o como en la consulta, con «_»)
export const A_QUIEN_ESPERA = [
  [/vendor|supplier|third|escalat|ssgg|purchase|infrastructure/i, 'proveedor externo'],
  [/client|customer|local.site|request.information/i, 'cliente'],
];
export const PENDIENTE = /^pending$/i;
