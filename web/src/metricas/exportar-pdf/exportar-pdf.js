import '../compartido/ventana.css';
import './exportar-pdf.css';
import { abrirVentana } from '../compartido/ventana.js';
import { ventanaHtml } from './ayudantes-ventana.js';
import { prepararLaVistaPrevia } from './ayudantes-vista-previa.js';

export const abrirExportarPdf = (peticion) => {
  const { fondo, cerrar } = abrirVentana(ventanaHtml(peticion.logo));
  prepararLaVistaPrevia(fondo, cerrar, peticion);
};
