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

const comoImagen = async (fichero) => {
  const url = URL.createObjectURL(fichero);
  if (await seVe(url)) return { name: fichero.name, size: fichero.size, url };
  URL.revokeObjectURL(url);
  return { name: fichero.name, size: fichero.size };
};

const comoFichero = (fichero) => (fichero.type.startsWith('image/') ? comoImagen(fichero) : { name: fichero.name, size: fichero.size });

const soltarElSobrante = (leido) => {
  if (leido.url) URL.revokeObjectURL(leido.url);
};

const anadirUno = (e, f, leido) => {
  const nuevo = leido.url ? { ...leido, n: e.ultimaImagen += 1 } : leido;
  e.ficheros = [...e.ficheros, nuevo];
  if (nuevo.n) ponerFicha(editorDe(f), nuevo.n);
};

export const anadirFicheros = async (e, f, lista) => {
  const vez = e.vez;
  for (const fichero of lista) {
    const leido = await comoFichero(fichero);
    if (e.vez !== vez) return soltarElSobrante(leido);
    anadirUno(e, f, leido);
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
