import { conEstado } from '../../shared/con-estado.js';
import { IMAGEN, IMAGEN_NO_VALIDA, IMAGEN_PESADA, MAX_IMAGEN, MAX_NOTAS, MAX_TITULO, MAX_URL, NOTAS_NO_VALIDAS, SIN_TITULO, SIN_URL, TITULO_LARGO, URL_LARGA, URL_WEB } from './constantes.js';

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

const problemaDeTitulo = (titulo) => {
  if (!titulo) return SIN_TITULO;
  return [...titulo].length > MAX_TITULO ? TITULO_LARGO : null;
};

const problemaDeUrl = (url) => {
  if (!URL_WEB.test(url)) return SIN_URL;
  return url.length > MAX_URL ? URL_LARGA : null;
};

const problemaDeImagen = (imagen) => {
  if (!imagen) return null;
  if (typeof imagen !== 'string' || !IMAGEN.test(imagen)) return IMAGEN_NO_VALIDA;
  return imagen.length > MAX_IMAGEN ? IMAGEN_PESADA : null;
};

const problemaDeNotas = (notas) => (notas && (typeof notas !== 'string' || notas.length > MAX_NOTAS) ? NOTAS_NO_VALIDAS : null);

export const camposDelEnlace = ({ title, url, image, notes }) => {
  const [titulo, direccion] = [texto(title), texto(url)];
  const problema = problemaDeTitulo(titulo) ?? problemaDeUrl(direccion) ?? problemaDeImagen(image) ?? problemaDeNotas(notes);
  return problema ? { error: problema } : { valor: { title: titulo, url: direccion, image: image || null, notes: notes || null } };
};

export const tituloRepetido = async (db, proyecto, titulo, propio) => {
  const { data, error } = await db.from('project_links').select().eq('project_id', proyecto);
  if (error) throw conEstado(500, error.message);
  return data.some((enlace) => enlace.id !== propio && enlace.title.toLowerCase() === titulo.toLowerCase());
};
