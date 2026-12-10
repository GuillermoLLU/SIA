export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "titulo: completa ? completa.padre : lateral && seccion ? nombre : 'Configuración',", cambia: "titulo: completa ? completa.padre : lateral || seccion ? nombre : 'Configuración',", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "volver: !!(seccion || lateral),", cambia: "volver: !!(seccion && lateral),", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "titulo: completa ? completa.padre : lateral && seccion ? nombre : 'Configuraci\u00f3n',", cambia: "titulo: completa ? completa.padre : lateral || seccion ? nombre : 'Configuraci\u00f3n',", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "titulo: completa ? completa.padre : lateral && seccion ? nombre : 'Configuraci\u00f3n',", cambia: "titulo: !completa ? completa?.padre : lateral && seccion ? nombre : 'Configuraci\u00f3n',", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "titulo: completa ? completa.padre : lateral && seccion ? nombre : 'Configuraci\u00f3n',", cambia: "titulo: completa ? completa.padre : lateral && seccion ? 'Configuraci\u00f3n' : nombre,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "volver: !!(seccion || lateral),", cambia: "volver: !(seccion || lateral),", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const versionDe = (configuracion) => (configuracion.version ? `SIA v${configuracion.version}` : SIN_VERSION);", cambia: "export const versionDe = (configuracion) => (!configuracion.version ? `SIA v${configuracion.version}` : SIN_VERSION);", pruebas: ["./reglas.test.js"] },
];
