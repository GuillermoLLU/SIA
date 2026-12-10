export const GRUPO = 'AYS SOPORTE';
export const ABIERTAS = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);
export const HECHAS = new Set(['RESOLVED', 'CLOSED']);
export const DIAS_DE_RESUELTAS = 7;
export const DIAS_DE_LECTURA = 30;
export const COLUMNAS = ['INCIDENTNUMBER', 'SUMMARY', 'TAGS', 'PRIORITY', 'STATUS', 'STATUSREASON', 'ASSIGNEE', 'ASSIGNEDGROUP',
  'REPORTEDDATE', 'LASTMODIFIEDDATE', 'LASTRESOLUTIONDATE', 'NOTES', 'CATEGORIZATIONTIER1', 'CATEGORIZATIONTIER2', 'CATEGORIZATIONTIER3',
  'RESOLUTION', 'VENDORTICKETNUMBER', 'CHILDREQUEST', 'LINKREMEDY', 'AUDIT_DETAIL', 'WORKLOG_DETAIL'];
export const RESUMEN = /^(\d{6})\s+(?:(?:cr[ií]tic[ao]|critical|alta|high|m[eé]dia|medium|baja|baixa|low)\b\s*)?/i;
export const CAMBIO_DE_ESTADO = /^(\S+ \S+) - .*? - Status: (.*?) → (.*)$/;
export const MAX_NOTAS = 120;
export const MAX_AUTOMATICA = 1000;
export const MAX_DEL_METODO = 20_000;
export const ELIGE_UN_CSV = 'Elige un fichero .csv.';
export const YA_SE_CARGA = 'Ya se está cargando un CSV: espera a que termine.';
