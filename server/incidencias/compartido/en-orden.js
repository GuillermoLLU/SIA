export const enOrden = async (platform, accessToken, llamadas) => {
  for (const [funcion, argumentos] of llamadas) await platform.rpc(accessToken, funcion, argumentos);
};
