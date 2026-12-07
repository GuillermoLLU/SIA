// Las incidencias de prueba del Remedy falso, con la forma de las filas del CSV
// de la consulta (seed.js las carga igual). Inventadas: ni centros ni personas
// ni textos de clientes. Cubren cada estado del flujo de SIA: en cola, en
// curso, pendiente de un tercero con su Jira, resuelta y una crítica.
const at = (day, time) => `2026-12-${day} ${time}:00.000`;
const row = (r) => ({
  NOTES: '', TAGS: '', STATUSREASON: '', ASSIGNEE: '', ASSIGNEDGROUP: 'AYS SOPORTE', LASTRESOLUTIONDATE: '', RESOLUTION: '',
  VENDORTICKETNUMBER: '', CHILDREQUEST: '', AUDIT_DETAIL: '', WORKLOG_DETAIL: '',
  CATEGORIZATIONTIER1: 'AYS SGA', CATEGORIZATIONTIER2: 'Almacén', CATEGORIZATIONTIER3: 'Expediciones', ...r,
});

export const DEMO_ROWS = [
  row({
    INCIDENTNUMBER: 'INC000000900001', SUMMARY: '900101 Alta No imprime etiquetas de expedición', PRIORITY: 'HIGH', STATUS: 'ASSIGNED',
    NOTES: 'Desde esta mañana la impresora de la línea 2 no saca etiquetas.', REPORTEDDATE: at('01', '08:10'), LASTMODIFIEDDATE: at('01', '08:10'),
  }),
  row({
    INCIDENTNUMBER: 'INC000000900002', SUMMARY: '900102 Media Pedido bloqueado en preparación', PRIORITY: 'MEDIUM', STATUS: 'ASSIGNED',
    TAGS: 'SISUINC', NOTES: 'El pedido 4711 no avanza de preparación.', REPORTEDDATE: at('01', '09:30'), LASTMODIFIEDDATE: at('01', '09:30'),
  }),
  row({
    INCIDENTNUMBER: 'INC000000900003', SUMMARY: '900103 Crítica El almacén no puede cerrar expediciones', PRIORITY: 'CRITICAL', STATUS: 'IN_PROGRESS',
    ASSIGNEE: 'Técnico de prueba', NOTES: 'Ninguna expedición del día se puede cerrar.', REPORTEDDATE: at('02', '07:45'), LASTMODIFIEDDATE: at('02', '08:05'),
    AUDIT_DETAIL: `${at('02', '08:05')} - tecnico.prueba - Status: Assigned → In Progress`,
    WORKLOG_DETAIL: `${at('02', '08:00')} - tecnico.prueba - [SITUACION INICIAL] El centro no puede cerrar ninguna expedición desde las 7:30.`,
  }),
  row({
    INCIDENTNUMBER: 'INC000000900004', SUMMARY: '900104 Baja Error al consultar stock de una ubicación', PRIORITY: 'LOW', STATUS: 'PENDING',
    STATUSREASON: 'Third Party Vendor Action Reqd', ASSIGNEE: 'Técnico de prueba', VENDORTICKETNUMBER: 'SISUPAC-9001',
    REPORTEDDATE: at('02', '10:00'), LASTMODIFIEDDATE: at('03', '12:00'),
    AUDIT_DETAIL: `${at('02', '11:00')} - tecnico.prueba - Status: Assigned → In Progress | ${at('03', '12:00')} - tecnico.prueba - Status: In Progress → Pending`,
    WORKLOG_DETAIL: `${at('03', '11:55')} - tecnico.prueba - [ESCALADO] Escalado a desarrollo en SISUPAC-9001. | ${at('02', '11:30')} - tecnico.prueba - [ANALISIS] Falla la consulta al servicio de stock.`,
  }),
  row({
    INCIDENTNUMBER: 'INC000000900005', SUMMARY: '900105 Media La terminal de radiofrecuencia se desconecta', PRIORITY: 'MEDIUM', STATUS: 'RESOLVED',
    STATUSREASON: 'No Further Action Required', ASSIGNEE: 'Técnico de prueba', RESOLUTION: 'Se reconfiguró el punto de acceso del muelle 3.',
    REPORTEDDATE: at('03', '09:00'), LASTMODIFIEDDATE: at('04', '10:00'), LASTRESOLUTIONDATE: at('04', '10:00'),
    AUDIT_DETAIL: `${at('03', '09:20')} - tecnico.prueba - Status: Assigned → In Progress | ${at('04', '10:00')} - tecnico.prueba - Status: In Progress → Resolved`,
    WORKLOG_DETAIL: `${at('04', '09:50')} - tecnico.prueba - [RESOLUCION] Reconfigurado el punto de acceso; el centro confirma que funciona.`,
  }),
];
