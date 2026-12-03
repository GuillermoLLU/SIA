export const devolverEnElBridge = (api, id) => api(`/issues/${encodeURIComponent(id)}/release`, { method: 'POST', body: {} });
