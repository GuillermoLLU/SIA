export const deLaIssue = (id) => `/issues/${encodeURIComponent(id)}`;

export const companerosDelBridge = async (api) => (await api('/issues/teammates')).teammates;

export const anotarEnElBridge = (api, id, nota) => api(`${deLaIssue(id)}/notes`, { method: 'POST', body: nota });
