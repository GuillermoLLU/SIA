export const CUENTA = 'INDITEX-INDITEX';
export const FUERA_DE_LA_VPN = 'Sin conexión a la VPN del cliente: Snowflake solo responde dentro de su red. Conéctate a la VPN y vuelve a actualizar.';
export const SIN_USUARIO = 'Configura tu usuario de Snowflake en Configuración → Snowflake.';
export const EXPLICACIONES = {
  390202: 'Snowflake ha rechazado esta versión del conector: actualiza SIA.',
  '002003': 'Tu rol de Snowflake no puede leer las tablas de Remedy (SGA.SIGLO): revisa el rol en Configuración → Snowflake.',
  '000606': 'Snowflake no tiene warehouse para la consulta: revisa el warehouse en Configuración → Snowflake.',
};
export const SIN_RED = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i;
