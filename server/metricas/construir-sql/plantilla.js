import { GRUPO } from '../compartido/constantes.js';

export const plantilla = (donde) => `
WITH incidents AS (
    SELECT * FROM SGA.SIGLO.REMEDY
    WHERE ${donde}
),
-- Solo las del grupo: de ellas se piden las notas, las hijas y el historial. Las demás llegan sin esos datos.
group_incidents AS (
    SELECT * FROM incidents WHERE TRIM(ASSIGNEDGROUP) = '${GRUPO}'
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
