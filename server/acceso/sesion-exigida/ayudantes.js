export const sinSesion = (partes, metodo) => (partes[1] === 'uploads' && metodo === 'GET') || partes[1] === 'version';

export const contextoDe = (autenticacion, token) => autenticacion.context(token).then((contexto) => ({ contexto }), (error) => {
  if (!error.status) throw error;
  return { caida: error };
});
