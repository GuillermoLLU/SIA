// lo que se avisa al acabar, con lo que dice el bridge: su aviso o lo hecho
export const avisoDe = (modo, hecho) => {
  if (hecho.warning) return hecho.warning;
  if (modo === 'diagnose') return `Diagnóstico anotado${hecho.started ? '; vuelve a En curso' : ''}.`;
  return hecho.jira === 'reopened' ? `${hecho.key} reabierto (pasa a ${hecho.status}) y anotado en Remedy.` : 'Anotado en Remedy; en Jira se reabre solo con el Sandbox.';
};
