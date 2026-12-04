import '../issues/issues.css';

export const mountBacklogView = (root, { api, toast, crearBacklog, crearPanelDeLaIssue, crearAsignacion }) => {
  const asignacion = crearAsignacion(root, { api, avisar: toast, abierta: () => panel.abierta(), alCambiar: () => panel.repintar(), alAsignar: async () => { panel.cerrar(); await backlog.ponerseAlDia(); } });
  const panel = crearPanelDeLaIssue(root, { api, avisar: toast, alCambiar: () => backlog.pintar(), asignacion });
  const backlog = crearBacklog(root, { api, avisar: toast, lateral: panel, alPulsarFila: panel.alternar });
  return { show: backlog.ensenar };
};
