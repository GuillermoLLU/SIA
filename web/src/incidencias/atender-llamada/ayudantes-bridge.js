export const buscarEnElBridge = async (api, q) => (await api(`/issues/search?q=${encodeURIComponent(q)}`)).results;

export const verEnElBridge = (api, id) => api(`/issues/${encodeURIComponent(id)}`);

export const anotarEnElBridge = (api, id, nota) => api(`/issues/${encodeURIComponent(id)}/notes`, { method: 'POST', body: nota });
