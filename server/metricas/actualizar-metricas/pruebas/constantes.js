import { filaDeRemedy } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';

export const CONFIG = { user: 'ANA@EXT.INDITEX.COM', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' };

export const AVISOS = { alConectar: () => {}, alSaberCuantas: () => {} };

export const SIN_HISTORIAL = { conHistorial: new Set(), alAvanzar: () => {} };

export const ESCALADA = filaDeRemedy({ ...INCIDENCIA, STATUS: 'ASSIGNED', VENDORTICKETNUMBER: 'TEC: SGA-1', WORKLOG_DETAIL: '2026-02-01 10:30:00.000 - ana - Abierto SGA-2 y FINISHED-1',
  AUDIT_DETAIL: '2026-02-01 10:20:00.000 - ana - Status_Reason:  → Third Party Vendor Action Reqd', LASTMODIFIEDDATE: '2026-02-03 10:00:00.000' });

export const TICKET = { created: '2026-02-01 11:00:00', resolved: '2026-02-02 11:00:00', status: 'Closed' };

export const CONSULTA_DE_LA_PRIMERA_CARGA = `
WITH incidents AS (
    SELECT * FROM SGA.SIGLO.REMEDY
    WHERE REPORTEDDATE >= TO_TIMESTAMP_NTZ(?, 'YYYY-MM-DD HH24:MI:SS.FF3')
),
-- Solo las del grupo: de ellas se piden las notas, las hijas y el historial. Las demás llegan sin esos datos.
group_incidents AS (
    SELECT * FROM incidents WHERE TRIM(ASSIGNEDGROUP) = 'AYS SOPORTE'
),
worklog_agg AS (
    SELECT w.INCIDENTNUMBER,
        LISTAGG(
            COALESCE(TO_VARCHAR(w.WORKLOGSUBMITDATE), '') || ' - ' ||
            COALESCE(TO_VARCHAR(w.SUBMITTER), '') || ' - ' ||
            COALESCE(TO_VARCHAR(w.DETAILEDDESCRIPTION), ''),
            ' | '
        ) WITHIN GROUP (ORDER BY w.WORKLOGSUBMITDATE, w.WORKLOGID) AS WORKLOG_DETAIL
    FROM SGA.SIGLO.REMEDY_WORKLOG w
    WHERE w.INCIDENTNUMBER IN (SELECT INCIDENTNUMBER FROM group_incidents)
    GROUP BY w.INCIDENTNUMBER
),
association_agg AS (
    SELECT a.PARENTREQUEST,
        LISTAGG(a.CHILDREQUEST, ' | ') WITHIN GROUP (ORDER BY a.CHILDREQUEST) AS CHILDREQUEST
    FROM SGA.SIGLO.REMEDY_ASSOCIATION a
    WHERE a.PARENTREQUEST IN (SELECT INCIDENTNUMBER FROM group_incidents)
    GROUP BY a.PARENTREQUEST
),
audit_agg AS (
    SELECT f.ORIGINAL_REQUEST_ID,
        LISTAGG(
            COALESCE(TO_VARCHAR(f.CREATE_DATE_C), '') || ' - ' ||
            COALESCE(TO_VARCHAR(f.SUBMITTER_C), '') || ' - ' ||
            COALESCE(TO_VARCHAR(f.FIELD), '') || ': ' ||
            COALESCE(TO_VARCHAR(f.FIELD_VALUE_ORIG), '') || ' → ' ||
            COALESCE(TO_VARCHAR(f.FIELD_VALUE), ''),
            ' | '
        ) WITHIN GROUP (ORDER BY f.CREATE_DATE_C, f.FIELD, f.FIELD_VALUE_ORIG, f.FIELD_VALUE, f.SUBMITTER_C) AS AUDIT_DETAIL
    FROM SGA.SIGLO.REMEDY_AUDIT_FIELD f
    WHERE f.ORIGINAL_REQUEST_ID IN (SELECT INCIDENTNUMBER FROM group_incidents)
    GROUP BY f.ORIGINAL_REQUEST_ID
)
SELECT t1.*, t2.WORKLOG_DETAIL, t3.CHILDREQUEST, t4.AUDIT_DETAIL,
    'https://itx.onbmc.com/arsys/servlet/ViewFormServlet?server=onbmc-s&form=HPD:Help+Desk&qual=%271000000161%27%3D%22' || t1.INCIDENTNUMBER || '%22' AS LINKREMEDY
FROM incidents t1
LEFT JOIN worklog_agg t2 ON t1.INCIDENTNUMBER = t2.INCIDENTNUMBER
LEFT JOIN association_agg t3 ON t1.INCIDENTNUMBER = t3.PARENTREQUEST
LEFT JOIN audit_agg t4 ON t1.INCIDENTNUMBER = t4.ORIGINAL_REQUEST_ID`;
