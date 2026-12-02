export const FIN_DE_IMAGEN = /\.(?:png|jpe?g|gif|webp)(?=\s|$)/gi;
export const PRINCIPIO_DE_RUTA = /(?<=^|\s)(?:\/|[A-Za-z]:\\)/g;
export const TIPOS = new Map([['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.gif', 'image/gif'], ['.webp', 'image/webp']]);
export const MAX_IMAGEN = 3 * 1024 * 1024;
export const MAX_RUTA = 1024;
export const MAX_IMAGENES = 100;
