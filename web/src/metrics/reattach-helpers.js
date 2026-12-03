export const untilIdle = async (api, ms) => { while (await api.progress()) await new Promise((r) => setTimeout(r, ms)); };
