export const FALSO = new URL('./copilot-falso.js', import.meta.url);
export const TRAMA = /\r\n\r\n(\{.*?\})(?=Content-Length|$)/gs;
export const ENTRE_MARCAS = /<<<\n([\s\S]*)\n>>>/;
export const PEDIDAS = 'traducciones.txt';
