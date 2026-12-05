export const subirAlBridge = (api, fichero) => api(`/issues/csv?name=${encodeURIComponent(fichero.name)}`, { method: 'POST', body: fichero, type: 'text/csv' });
