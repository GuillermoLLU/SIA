const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
export const FOTO = { name: 'foto ñ.png', mimeType: 'image/png', buffer: PNG };
export const NOTAS = { name: 'notas.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') };
export const VACIO = { name: 'vacío.txt', mimeType: 'text/plain', buffer: Buffer.alloc(0) };
export const RUTAS = /^mira\n\S.*uploads\/1-foto__\.png\n\S.*uploads\/2-notas\.txt$/;
