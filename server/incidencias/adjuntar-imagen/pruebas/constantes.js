import { PNG } from '../../compartido/pruebas/constantes.js';

export const TEXTO = Buffer.from('no soy imagen').toString('base64');
export const IMAGENES_DE_VERDAD = [
  ['un PNG', Buffer.from(PNG, 'base64')],
  ['un JPEG', Buffer.from('ffd8ffe000104a464946', 'hex')],
  ['un GIF', Buffer.from('GIF89a\u0001\u0000')],
  ['un WebP', Buffer.from('RIFF\u0000\u0000\u0000\u0000WEBPVP8 ')],
  ['un AVIF', Buffer.concat([Buffer.from('0000001c', 'hex'), Buffer.from('ftypavif')])],
  ['un SVG', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')],
  ['un SVG cuya etiqueta acaba en el último byte del primer kilo', Buffer.from(`${' '.repeat(1019)}<svg>`)],
  ['un SVG con su cabecera, un comentario y su DOCTYPE', Buffer.from('\uFEFF <?xml version="1.0"?>\n<!-- dibujo -->\n<!DOCTYPE svg>\n<SVG>')],
];
export const NO_IMAGENES = [
  ['un texto', Buffer.from('no soy imagen')],
  ['nada', Buffer.alloc(0)],
  ['el principio de un PNG', Buffer.from('89504e47', 'hex')],
  ['un PNG con un byte cambiado', Buffer.from('89504e470d0a1a0b', 'hex')],
  ['una página', Buffer.from('<html><svg></svg></html>')],
  ['algo que empieza como un SVG sin serlo', Buffer.from('<svgx>')],
  ['un WebP fuera de su sitio', Buffer.from('WEBP')],
  ['un SVG cuya etiqueta acaba un byte después del primer kilo', Buffer.from(`${' '.repeat(1020)}<svg>`)],
  ['un SVG pasado el primer kilo', Buffer.from(`${' '.repeat(1024)}<svg>`)],
];
