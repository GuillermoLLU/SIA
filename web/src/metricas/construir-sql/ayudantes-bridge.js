export const consultaDelBridge = async (api, desde, hasta) => (await api(`/metrics/sql?from=${encodeURIComponent(desde)}&to=${encodeURIComponent(hasta)}`)).sql;
