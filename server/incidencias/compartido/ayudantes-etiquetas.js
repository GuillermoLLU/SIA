// Las etiquetas de Remedy (el campo TAGS: «SIGLO_TIP_SOL=1;SISUINC»): sus nombres y añadir una sin tocar las demás
// (escalar a un N3 añade ITD)
const entradas = (etiquetas) => String(etiquetas ?? '').split(';').map((e) => e.trim()).filter(Boolean);

const tieneEtiqueta = (etiquetas, nombre) => entradas(etiquetas).some((e) => e.split('=')[0] === nombre);
// con esa etiqueta (si ya la tiene, igual)
export const conEtiqueta = (etiquetas, nombre) => (tieneEtiqueta(etiquetas, nombre) ? String(etiquetas) : [...entradas(etiquetas), nombre].join(';'));
