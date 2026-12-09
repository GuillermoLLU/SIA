export const SIN_MOTIVO = 'Escribe por qué no convence la solución.';
export const SIN_JIRA = 'Esta incidencia no lleva un Jira en su número de proveedor.';
export const SOLO_PENDIENTE = 'Solo se reabre el escalado de una incidencia pendiente.';
export const SIN_JIRA_PARA_REABRIR = 'Para reabrirlo hay que mirarlo en Jira: configura Jira en ⚙️ Credenciales → Jira o enciende el Sandbox.';
export const noExiste = (clave) => `${clave} no existe en Jira (o no se puede ver).`;
export const noResuelto = (clave, estado) => `${clave} no está resuelto (${estado}): no hay nada que reabrir.`;
export const sinTransicion = (clave) => `${clave} no tiene ninguna transición para volver a abrirlo.`;
export const comentarioDeReabrir = (id, motivo) => `Reabierto por soporte (${id}): la solución no resuelve la incidencia.\n\n${motivo}`;
export const notaDeReabrir = (clave, estado, motivo) => `Reabierto el escalado ${clave}${estado ? ` (pasa a ${estado})` : ''}: ${motivo}`;
