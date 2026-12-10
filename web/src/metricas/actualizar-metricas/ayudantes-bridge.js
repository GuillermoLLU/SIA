export const comprobarElBridge = (api) => api('/metrics/ready');

export const actualizarEnElBridge = (api, rango) => api('/metrics/update', { method: 'POST', ...(rango ? { body: rango } : {}) });

export const cancelarEnElBridge = (api) => api('/metrics/cancel', { method: 'POST' });

export const leerLasMetricas = async (api) => (await api('/metrics')).data;
