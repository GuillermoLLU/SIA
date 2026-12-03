const deLaIssue = (id) => `/issues/${encodeURIComponent(id)}`;

export const companerosDelBridge = async (api) => (await api('/issues/teammates')).teammates;

export const quedarmelaEnElBridge = (api, id) => api(`${deLaIssue(id)}/take`, { method: 'POST', body: {} });

export const anotarEnElBridge = (api, id, body) => api(`${deLaIssue(id)}/notes`, { method: 'POST', body: { body } });
