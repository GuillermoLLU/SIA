import { SIN_VERSION } from './constantes.js';

export const cabeceraDe = ({ seccion, nombre, lateral, completa }) => ({
  titulo: completa ? completa.padre : lateral && seccion ? nombre : 'Configuración',
  volver: !!(seccion || lateral),
});

export const versionDe = (configuracion) => (configuracion.version ? `SIA v${configuracion.version}` : SIN_VERSION);
