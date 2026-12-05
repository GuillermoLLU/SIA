export const cargasPedidas = (pagina) => {
  const cargas = [];
  pagina.on('request', (peticion) => { if (peticion.url().includes('/metrics/update')) cargas.push(peticion.postDataJSON()); });
  return cargas;
};

export const respuestaDeLaCarga = (pagina) => pagina.waitForResponse((respuesta) => respuesta.url().includes('/metrics/update'));
