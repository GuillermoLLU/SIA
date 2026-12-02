import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const elegir = async (pagina, ficheros) => {
  const [selector] = await Promise.all([pagina.waitForEvent('filechooser'), pagina.click(conMarca('adjuntar'))]);
  await selector.setFiles(ficheros);
};

const conFichero = (pagina) => pagina.evaluateHandle(() => {
  const datos = new DataTransfer();
  datos.items.add(new File(['hola'], 'suelto.txt', { type: 'text/plain' }));
  return datos;
});

export const arrastrar = async (pagina, evento, donde) => pagina.locator(donde).dispatchEvent(evento, { dataTransfer: await conFichero(pagina) });

export const pegar = async (pagina) => pagina.locator(conMarca('caja-del-chat')).evaluate((caja, clipboardData) => caja.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true })), await conFichero(pagina));

export const fichas = (pagina) => pagina.locator(conMarca('adjunto-en-la-caja'));

export const retenerSubidas = async (pagina) => {
  const subidas = [];
  await pagina.route('**/api/upload', (ruta) => subidas.push(ruta));
  return subidas;
};

export const soltarSubidas = async (pagina, subidas) => {
  const llegada = pagina.waitForResponse('**/api/upload');
  await subidas[0].continue();
  await (await llegada).finished();
  await pagina.waitForTimeout(200);
};
