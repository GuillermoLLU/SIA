export const abrirEnlaces = async (pagina) => {
  await pagina.click('.top-ini');
  await pagina.locator('#settings-links .dir-item').first().waitFor();
};

export const filasEnPantalla = (pagina) => pagina.$$eval('#settings-links .dir-item', (lista) => lista.map((fila) => fila.textContent.replace(/\s+/g, ' ').trim()));

export const rellenar = async (pagina, { titulo, url }) => {
  await pagina.fill('#link-f-title', titulo);
  await pagina.fill('#link-f-url', url);
};
