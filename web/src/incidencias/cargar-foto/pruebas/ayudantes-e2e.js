export const cargasPedidas = (pagina) => {
  const veces = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && new URL(peticion.url()).pathname.endsWith('/issues/csv')) veces.push(peticion.url()); });
  return veces;
};
