// Un ticket de Jira de un escalado: su detalle ahora, o por qué no se tiene, y el enlace a él en el Jira configurado

// El detalle de un ticket en Jira ahora → { jira } o, si no se tiene, { jira: null, jiraError: el porqué (sin Jira
// configurado, que no existe o que no se llega) }
export const detalleOPorQue = async (jira, clave) => {
  try {
    const ticket = await jira.detalle(clave);
    return ticket ? { jira: ticket } : { jira: null, jiraError: `${clave} no existe en Jira (o no se puede ver).` };
  } catch (error) {
    return { jira: null, jiraError: error.message };
  }
};

// El enlace a un ticket en el Jira configurado, o '' sin Jira
export const enlaceAlTicket = (base, clave) => (base ? `${base.replace(/\/+$/, '')}/browse/${clave}` : '');
