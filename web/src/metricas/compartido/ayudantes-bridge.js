export const avanceDelBridge = async (api) => (await api('/metrics/progress')).progress;
