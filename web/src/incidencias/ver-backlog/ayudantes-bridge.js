export const colaDelBridge = (api, regla) => api(`/backlog?rule=${encodeURIComponent(regla)}`);
