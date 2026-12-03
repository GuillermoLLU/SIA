export const anotarEnElBridge = (api, id, body) => api(`/issues/${encodeURIComponent(id)}/notes`, { method: 'POST', body: { body } });
