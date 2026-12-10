export const leerConexiones = async (platform, jwt) => new Map((await platform.rpc(jwt, 'platform_base_access')).map((acceso) => [acceso.id, { url: acceso.url, key: acceso.publishable_key, powerKey: acceso.power_key }]));

export const clavesPorBase = (filas) => new Map(filas.map((fila) => [fila.base_id, fila.power_key]));
