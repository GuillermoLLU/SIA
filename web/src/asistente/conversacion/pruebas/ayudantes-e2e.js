import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

export const mensajes = (pagina, cuales) => pagina.locator(conMarca(`mensaje-${cuales}`)).allInnerTexts();
