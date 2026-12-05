export const createMetricsApi = (api) => ({
  load: async () => (await api('/metrics')).data,
});
