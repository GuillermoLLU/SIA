export const subirAlBridge = (api, fichero, senal) => api(`/metrics/csv?name=${encodeURIComponent(fichero.name)}`, { method: 'POST', body: fichero, type: 'text/csv', signal: senal });

export const avanceDelBridge = async (api) => (await api('/metrics/progress')).progress;

export const cancelarEnElBridge = (api) => api('/metrics/cancel', { method: 'POST' });
