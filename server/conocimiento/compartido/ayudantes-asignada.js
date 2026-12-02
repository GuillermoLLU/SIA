export const baseDeLasFilas = (filas) => (filas.length ? {
  id: `p-${filas[0].base_id}`,
  name: filas[0].base_name,
  url: filas[0].url,
  key: filas[0].publishable_key,
  tokens: filas.map((fila) => fila.group_token).filter(Boolean),
  powerKey: filas[0].power_key || '',
} : null);
