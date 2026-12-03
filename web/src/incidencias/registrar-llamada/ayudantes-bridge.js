export const anotarEnElBridge = (api, id, nota) => api(`/issues/${encodeURIComponent(id)}/notes`, { method: 'POST', body: nota });
