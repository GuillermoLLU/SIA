// Cliente de /api/issues: mi mesa, coger la siguiente, el detalle, devolverla,
// traspasarla, las notas y el histórico en SIA, el equipo (para traspasar), el
// borrador de Resolver, Escalar y cargar el CSV de la foto. `api`: el cliente del bridge (ui/api.js).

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
    // traspasarla a otro equipo (team-transfer.js del bridge): en Remedy y con su nota
    transferTeam: (issueId, team, note, release = false) => api(`/issues/${id(issueId)}/transfer-team`, { method: 'POST', body: { team, note, release } }),
    release: (issueId, reason) => api(`/issues/${id(issueId)}/release`, { method: 'POST', body: { reason } }),
    take: (issueId) => api(`/issues/${id(issueId)}/take`, { method: 'POST', body: {} }),
    // Resolver: abrirlo ({ check, draft }) y confirmarlo; el bridge lo comprueba todo
    startResolve: (issueId) => api(`/issues/${id(issueId)}/resolve`),
    resolve: (issueId, fields) => api(`/issues/${id(issueId)}/resolve`, { method: 'POST', body: fields }),
    // el borrador de Resolver, en la BBDD local: el texto y sus imágenes ({ name, type, data en base64 }, numeradas)
    saveDraft: (issueId, fields) => api(`/issues/${id(issueId)}/draft`, { method: 'PUT', body: fields }),
    saveDraftFile: (issueId, file) => api(`/issues/${id(issueId)}/draft/file`, { method: 'PUT', body: file }),
    draftFile: (issueId, n) => api(`/issues/${id(issueId)}/draft/file/${n}`),
    dropDraftFile: (issueId, n) => api(`/issues/${id(issueId)}/draft/file/${n}`, { method: 'DELETE' }),
    // Escalar: abrirlo ({ check, draft }), confirmarlo y su borrador; el bridge comprueba las notas
    // la pestaña Recurrencia: buscar con unos filtros ({ center, module }, '' = todos; null: los del método)
    // y relacionarla en Remedy con las elegidas (to: sus ids)
    recurrence: (issueId, filters) => api(`/issues/${id(issueId)}/recurrence${filters ? `?${new URLSearchParams(filters)}` : ''}`),
    // una incidencia para ver su detalle desde una búsqueda (de la foto o de Remedy)
    detail: (issueId) => api(`/issues/${id(issueId)}/detail`),
    // los antecedentes: buscar entre las resueltas y cerradas del periodo (filters: { center, module, q, days }; null:
    // los del método y 3 meses), el plan y relacionar, y las notas de sin antecedentes y de los de su grupo
    background: (issueId, filters) => api(`/issues/${id(issueId)}/background${filters ? `?${new URLSearchParams(filters)}` : ''}`),
    backgroundPlan: (issueId, to, parent = '', days = 90) => api(`/issues/${id(issueId)}/background/plan`, { method: 'POST', body: { to, parent, days } }),
    relateBackground: (issueId, to, parent = '', days = 90) => api(`/issues/${id(issueId)}/background`, { method: 'POST', body: { to, parent, days } }),
    backgroundNone: (issueId, days = 90) => api(`/issues/${id(issueId)}/background/none`, { method: 'POST', body: { days } }),
    backgroundRegister: (issueId) => api(`/issues/${id(issueId)}/background/register`, { method: 'POST', body: {} }),
    // «Sin recurrencia»: la nota la escribe el bridge (a mano no se puede)
    recurrenceNone: (issueId) => api(`/issues/${id(issueId)}/recurrence/none`, { method: 'POST', body: {} }),
    // (el plan, con sus relaciones en Remedy, para confirmarlo; y lo confirmado, con la padre elegida en un grupo nuevo)
    recurrencePlan: (issueId, to, parent = '') => api(`/issues/${id(issueId)}/recurrence/plan`, { method: 'POST', body: { to, parent } }),
    relateRecurrence: (issueId, to, parent = '') => api(`/issues/${id(issueId)}/recurrence`, { method: 'POST', body: { to, parent } }),
    // su escalado: el detalle de su Jira (y el diagnóstico propuesto), el diagnóstico y reabrirlo
    issueJira: (issueId) => api(`/issues/${id(issueId)}/jira`),
    diagnose: (issueId, text) => api(`/issues/${id(issueId)}/diagnosis`, { method: 'POST', body: { text } }),
    reopenEscalation: (issueId, reason) => api(`/issues/${id(issueId)}/escalation/reopen`, { method: 'POST', body: { reason } }),
    // reclamar respuesta: la nota de la reclamación y lo reclamado (con el Sandbox, también como comentario en su Jira)
    chase: (issueId, note, message) => api(`/issues/${id(issueId)}/chase`, { method: 'POST', body: { note, message } }),
    // el escalado de su grupo (Relaciones): el detalle del Jira y vincularla a él
    escalation: (issueId, key) => api(`/issues/${id(issueId)}/escalation/${encodeURIComponent(key)}`),
    linkEscalation: (issueId, key, level = '') => api(`/issues/${id(issueId)}/escalation`, { method: 'POST', body: { key, level } }),
    // la pestaña Categorización: título y catálogos de Remedy, y guardarlos en Remedy
    categorization: (issueId) => api(`/issues/${id(issueId)}/categorization`),
    saveCategorization: (issueId, values) => api(`/issues/${id(issueId)}/categorization`, { method: 'PUT', body: values }),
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
