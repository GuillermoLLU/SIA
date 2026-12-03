export const createIssuesApi = (api) => {
  const id = (x) => encodeURIComponent(x);
  return {
    desk: () => api('/issues'),
    // mirar los Jira de los escalados del equipo ahora, sin esperar a la media hora
    checkJira: () => api('/issues/escalations/check', { method: 'POST', body: {} }),
    next: () => api('/issues/next', { method: 'POST', body: {} }),
    teammates: async () => (await api('/issues/teammates')).teammates,
    // por su número de Remedy, sea de quien sea (atender la llamada de un centro)
    search: async (q) => (await api(`/issues/search?q=${encodeURIComponent(q)}`)).results,
    get: (issueId) => api(`/issues/${id(issueId)}`),
    release: (issueId) => api(`/issues/${id(issueId)}/release`, { method: 'POST', body: {} }),
    take: (issueId) => api(`/issues/${id(issueId)}/take`, { method: 'POST', body: {} }),
    // Escalar: abrirlo ({ check, draft }), confirmarlo y su borrador; el bridge comprueba las notas
    startEscalate: (issueId) => api(`/issues/${id(issueId)}/escalate`),
    escalate: (issueId, fields) => api(`/issues/${id(issueId)}/escalate`, { method: 'POST', body: fields }),
    saveEscalateDraft: (issueId, fields) => api(`/issues/${id(issueId)}/escalate/draft`, { method: 'PUT', body: fields }),
    transfer: (issueId, to, comment) => api(`/issues/${id(issueId)}/transfer`, { method: 'POST', body: { to, comment } }),
    // visibility: 'private' | 'internal' (sin decirlo) | 'public' · tag: una etiqueta del método o null
    addNote: (issueId, body, { visibility, tag } = {}) => api(`/issues/${id(issueId)}/notes`, { method: 'POST', body: { body, visibility, tag } }),
    editNote: (issueId, noteId, body) => api(`/issues/${id(issueId)}/notes/${id(noteId)}`, { method: 'PUT', body: { body } }),
    timeline: async (issueId) => (await api(`/issues/${id(issueId)}/timeline`)).timeline,
    // el fichero tal cual: el bridge lo lee en streaming
    upload: (file) => api(`/issues/csv?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file, type: 'text/csv' }),
  };
};
