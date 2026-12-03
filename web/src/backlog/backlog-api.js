export const createBacklogApi = (api) => ({
  // → { taken, rule, rules, issues } en el orden de la regla pedida
  list: (rule) => api(`/backlog${rule ? `?rule=${encodeURIComponent(rule)}` : ''}`),
  // → { issue, claimedBy }
  get: (id) => api(`/backlog/${encodeURIComponent(id)}`),
  people: async () => (await api('/backlog/people')).people,
  assign: (id, to) => api(`/backlog/${encodeURIComponent(id)}/assign`, { method: 'POST', body: { to } }),
});
