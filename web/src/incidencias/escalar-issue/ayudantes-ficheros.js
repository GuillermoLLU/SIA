import { ponerFicha, quitarFichas } from './ayudantes-editor.js';
import { editorDe } from './ayudantes-formulario.js';
import { ficherosHtml } from './ayudantes-vista-pasos.js';
import { FORMULARIO } from './constantes.js';

export const hayFicheros = (evento) => [...evento.dataTransfer.types].includes('Files');

export const pintarFicheros = (e, f) => {
  f.querySelector('[data-esc-file-list]').innerHTML = ficherosHtml(e.ficheros);
};

const seVe = (url) => new Promise((listo) => {
  const imagen = new Image();
  imagen.onload = () => listo(true);
  imagen.onerror = () => listo(false);
  imagen.src = url;
});

const comoImagen = async (e, fichero) => {
  const url = URL.createObjectURL(fichero);
  if (await seVe(url)) return { name: fichero.name, size: fichero.size, n: e.ultimaImagen += 1, url };
  URL.revokeObjectURL(url);
  return { name: fichero.name, size: fichero.size };
};

const comoFichero = (e, fichero) => (fichero.type.startsWith('image/') ? comoImagen(e, fichero) : { name: fichero.name, size: fichero.size });

const anadirUno = async (e, f, fichero) => {
  const nuevo = await comoFichero(e, fichero);
  e.ficheros = [...e.ficheros, nuevo];
  if (nuevo.n) ponerFicha(editorDe(f), nuevo.n);
};

export const anadirFicheros = async (e, f, lista) => {
  const id = e.abierta;
  for (const fichero of lista) {
    if (e.abierta !== id) return;
    await anadirUno(e, f, fichero);
  }
  pintarFicheros(e, f);
};

export const quitarFichero = (e, f, i) => {
  const fichero = e.ficheros[i];
  e.ficheros = e.ficheros.filter((otro, k) => k !== i);
  if (fichero.n) {
    URL.revokeObjectURL(fichero.url);
    quitarFichas(editorDe(f), fichero.n);
    editorDe(f).dispatchEvent(new Event('input', { bubbles: true }));
  }
  pintarFicheros(e, f);
};

export const soltarLosFicheros = (e) => e.ficheros.filter((fichero) => fichero.url).forEach((fichero) => URL.revokeObjectURL(fichero.url));

export const zonaDeSoltar = (evento) => hayFicheros(evento) && evento.target.closest(`${FORMULARIO}[data-step="3"]`);
