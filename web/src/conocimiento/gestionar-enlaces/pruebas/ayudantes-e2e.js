import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const abrirEnlaces = async (pagina) => {
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.locator('[data-enlace]').first().waitFor();
};

export const filasEnPantalla = (pagina) => pagina.$$eval('[data-enlace]', (lista) => lista.map((fila) => fila.textContent.replace(/\s+/g, ' ').trim()));

export const rellenar = async (pagina, { titulo, url }) => {
  await pagina.fill(conMarca('titulo-del-enlace'), titulo);
  await pagina.fill(conMarca('url-del-enlace'), url);
};

export const guardar = async (pagina, pulsar) => {
  const releida = pagina.waitForResponse((respuesta) => respuesta.url().endsWith('/api/links') && respuesta.request().method() === 'GET');
  await pulsar(conMarca('guardar-enlace'));
  await releida;
};
