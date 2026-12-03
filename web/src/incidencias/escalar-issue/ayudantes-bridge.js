const deLaIssue = (id) => `/issues/${encodeURIComponent(id)}/escalate`;

export const abrirEnElBridge = (api, id) => api(deLaIssue(id));

export const guardarBorrador = (api, id, campos) => api(`${deLaIssue(id)}/draft`, { method: 'PUT', body: campos });

export const escalarEnElBridge = (api, id, campos) => api(deLaIssue(id), { method: 'POST', body: campos });
