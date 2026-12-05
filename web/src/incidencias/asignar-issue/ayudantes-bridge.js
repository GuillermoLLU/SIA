export const equipoDelBridge = async (api) => (await api('/backlog/people')).people;

export const asignarEnElBridge = (api, id, to) => api(`/backlog/${encodeURIComponent(id)}/assign`, { method: 'POST', body: { to } });
