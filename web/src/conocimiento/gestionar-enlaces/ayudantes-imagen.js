import { encoger } from './ayudantes-reglas.js';
import { NO_SE_LEE } from './constantes.js';

const enLienzo = (imagen, original) => {
  try {
    const { ancho, alto } = encoger(imagen.width, imagen.height);
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    lienzo.getContext('2d').drawImage(imagen, 0, 0, ancho, alto);
    const encogida = lienzo.toDataURL('image/webp', 0.85);
    return encogida.length < original.length ? encogida : original;
  } catch {
    return original;
  }
};

const desdeDataUri = (original) => new Promise((listo) => {
  const imagen = new Image();
  imagen.onerror = () => listo(original);
  imagen.onload = () => listo(enLienzo(imagen, original));
  imagen.src = original;
});

export const encogerImagen = (fichero) => new Promise((listo, fallo) => {
  const lector = new FileReader();
  lector.onerror = () => fallo(new Error(NO_SE_LEE));
  lector.onload = () => listo(desdeDataUri(String(lector.result)));
  lector.readAsDataURL(fichero);
});
