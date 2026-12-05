export const MUTANTES = [
  { fichero: '../ayudantes.js', busca: '|| desde > hasta)', cambia: ')', pruebas: ['./consulta.test.js'] },
  { fichero: '../ayudantes.js', busca: 't.setUTCDate(t.getUTCDate() + 1);', cambia: '', pruebas: ['./consulta.test.js'] },
  { fichero: '../ayudantes.js', busca: ".toISOString().slice(0, 10) === dia", cambia: ".length === 10", pruebas: ['./consulta.test.js'] },
  { fichero: '../consulta.js', busca: " AND TRIM(ASSIGNEDGROUP) = '${GRUPO}'", cambia: '', pruebas: ['./consulta.test.js'] },
  { fichero: "../plantilla.js", busca: "COALESCE(TO_VARCHAR(w.WORKLOGSUBMITDATE), '') || ' - ' ||", cambia: "COALESCE(TO_VARCHAR(w.WORKLOGSUBMITDATE), '') && ' - ' ||", pruebas: ["./consulta.test.js"] },
  { fichero: "../plantilla.js", busca: "COALESCE(TO_VARCHAR(w.SUBMITTER), '') || ' - ' ||", cambia: "COALESCE(TO_VARCHAR(w.SUBMITTER), '') && ' - ' ||", pruebas: ["./consulta.test.js"] },
  { fichero: "../plantilla.js", busca: "COALESCE(TO_VARCHAR(f.CREATE_DATE_C), '') || ' - ' ||", cambia: "COALESCE(TO_VARCHAR(f.CREATE_DATE_C), '') && ' - ' ||", pruebas: ["./consulta.test.js"] },
  { fichero: "../plantilla.js", busca: "COALESCE(TO_VARCHAR(f.SUBMITTER_C), '') || ' - ' ||", cambia: "COALESCE(TO_VARCHAR(f.SUBMITTER_C), '') && ' - ' ||", pruebas: ["./consulta.test.js"] },
  { fichero: "../plantilla.js", busca: "COALESCE(TO_VARCHAR(f.FIELD), '') || ': ' ||", cambia: "COALESCE(TO_VARCHAR(f.FIELD), '') && ': ' ||", pruebas: ["./consulta.test.js"] },
  { fichero: "../plantilla.js", busca: "'https://itx.onbmc.com/arsys/servlet/ViewFormServlet?server=onbmc-s&form=HPD:Help+Desk&qual=%271000000161%27%3D%22' || t1.INCIDENTNUMBER || '%22' AS LINKREMEDY", cambia: "'https://itx.onbmc.com/arsys/servlet/ViewFormServlet?server=onbmc-s&form=HPD:Help+Desk&qual=%271000000161%27%3D%22' && t1.INCIDENTNUMBER || '%22' AS LINKREMEDY", pruebas: ["./consulta.test.js"] },
  { fichero: "../plantilla.js", busca: "COALESCE(TO_VARCHAR(f.FIELD_VALUE_ORIG), '') || ' → ' ||", cambia: "COALESCE(TO_VARCHAR(f.FIELD_VALUE_ORIG), '') && ' → ' ||", pruebas: ["./consulta.test.js"] },
];
