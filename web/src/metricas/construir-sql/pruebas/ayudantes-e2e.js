export const consultasPedidas = (pagina) => {
  const pedidas = [];
  pagina.on('request', (peticion) => { if (peticion.url().includes('/metrics/sql?')) pedidas.push(peticion.url()); });
  return pedidas;
};
