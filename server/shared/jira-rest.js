// Lo común de la API REST v2 de Jira Server para quien la llama: Métricas (los tiempos de escalado,
// metricas/actualizar-metricas) y los escalados de Issues (incidencias/compartido/jira.js).

// El equipo asignado de un ticket («Equipo Asignado»): ITSMECOM es un proyecto con muchos equipos
export const CAMPO_DE_EQUIPO = 'customfield_18260';

// «2026-02-03T10:15:30.000+0100» → «2026-02-03 10:15:30», en hora de Madrid y sin zona, como las fechas de Remedy
const HORA_DE_MADRID = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
export const enHoraDeMadrid = (iso) => {
  if (!iso) return '';
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime()) ? '' : HORA_DE_MADRID.format(fecha);
};

// Una respuesta de Jira que no es la esperada, como error con su estado
export const respuestaMala = (respuesta) => Object.assign(new Error(`HTTP ${respuesta.status}`), { status: respuesta.status });

// Los errores de Jira, en lo que la persona puede hacer (503)
const SIN_LLEGAR = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|CERT|certificate/i;
const falla = (mensaje) => Object.assign(new Error(mensaje), { status: 503 });
export const explicar = (error) => {
  if (error.status === 401 || error.status === 403) return falla('Jira ha rechazado el token: revísalo en ⚙️ Credenciales → Jira.');
  if (SIN_LLEGAR.test(`${error?.code} ${error?.message} ${error?.cause?.code}`)) return falla('No se llega a Jira: comprueba la VPN y la URL en ⚙️ Credenciales → Jira.');
  return falla(`Jira: ${error?.message || 'error desconocido'}`);
};
