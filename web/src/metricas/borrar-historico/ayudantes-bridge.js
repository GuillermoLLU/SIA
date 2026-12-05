export const borrarEnElBridge = (api) => api('/metrics/clear', { method: 'POST' });

export const avanceDelBridge = async (api) => (await api('/metrics/progress')).progress;
