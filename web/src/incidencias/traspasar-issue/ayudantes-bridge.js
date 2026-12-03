const deLaIssue = (id) => `/issues/${encodeURIComponent(id)}`;

export const companerosDelBridge = async (api) => (await api('/issues/teammates')).teammates;

export const traspasarEnElBridge = (api, id, to, comment) => api(`${deLaIssue(id)}/transfer`, { method: 'POST', body: { to, comment } });

export const anotarEnElBridge = (api, id, body) => api(`${deLaIssue(id)}/notes`, { method: 'POST', body: { body } });
