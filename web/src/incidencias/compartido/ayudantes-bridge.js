export const deLaIssue = (id) => `/issues/${encodeURIComponent(id)}`;

export const anotarEnElBridge = (api, id, nota) => api(`${deLaIssue(id)}/notes`, { method: 'POST', body: nota });
