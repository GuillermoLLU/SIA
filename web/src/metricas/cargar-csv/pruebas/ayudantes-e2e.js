export const subidasDe = (pagina) => {
  const subidas = [];
  pagina.on('request', (peticion) => { if (peticion.url().includes('/metrics/csv?')) subidas.push(peticion.url()); });
  return subidas;
};
