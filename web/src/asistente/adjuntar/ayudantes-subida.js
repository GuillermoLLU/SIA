import { esc } from '../../ui/html.js';
import { esImagen, sinCabecera } from './ayudantes-reglas.js';
import { ILEGIBLE, NO_SE_PUDO } from './constantes.js';

const leer = (fichero) => new Promise((listo, fallo) => {
  const lector = new FileReader();
  lector.onload = () => listo(sinCabecera(lector.result));
  lector.onerror = () => fallo(new Error(ILEGIBLE));
  lector.readAsDataURL(fichero);
});

const subir = async ({ api, dialogos }, chat, fichero) => {
  try {
    const { name: nombre, absPath: ruta } = await api('/upload', { method: 'POST', body: { name: fichero.name, data: await leer(fichero) } });
    chat.adjuntar({ nombre, ruta, url: URL.createObjectURL(fichero), esImagen: esImagen(nombre) });
  } catch (error) {
    dialogos.alert(NO_SE_PUDO, esc(error.message));
  }
};

export const subirTodos = (e, chat, ficheros) => {
  for (const fichero of ficheros) subir(e, chat, fichero);
};
