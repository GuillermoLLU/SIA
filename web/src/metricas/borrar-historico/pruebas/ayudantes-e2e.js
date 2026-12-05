export const cargarEnElBridge = (pagina, texto) => pagina.evaluate(async (csv) => {
  const respuesta = await fetch(`http://localhost:${new URLSearchParams(location.search).get('api')}/api/metrics/csv?name=prueba.csv`, { method: 'POST', headers: { 'X-SIA-Auth': sessionStorage.getItem('sia-auth'), 'Content-Type': 'text/csv' }, body: csv });
  return respuesta.status;
}, texto);

export const borradosDe = (pagina) => {
  const borrados = [];
  pagina.on('request', (peticion) => { if (peticion.url().includes('/metrics/clear')) borrados.push(peticion.method()); });
  return borrados;
};
