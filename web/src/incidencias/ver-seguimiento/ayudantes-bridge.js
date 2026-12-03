export const seguimientoDelBridge = async (api, id) => (await api(`/issues/${encodeURIComponent(id)}/timeline`)).timeline;
