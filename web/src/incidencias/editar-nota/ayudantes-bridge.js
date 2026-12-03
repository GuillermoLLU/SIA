export const editarEnElBridge = (api, issue, nota, cambio) => api(`/issues/${encodeURIComponent(issue)}/notes/${encodeURIComponent(nota)}`, { method: 'PUT', body: cambio });
