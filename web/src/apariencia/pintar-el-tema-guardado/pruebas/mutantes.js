export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "return JSON.parse(texto);", cambia: "return texto;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "return null;", cambia: "return {};", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const coloresCompletos = (colores) => colores !== null && COLORES_DE_UN_TEMA.every((k) => typeof colores[k] === 'string');", cambia: "export const coloresCompletos = (colores) => COLORES_DE_UN_TEMA.every((k) => typeof colores[k] === 'string');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const coloresCompletos = (colores) => colores !== null && COLORES_DE_UN_TEMA.every((k) => typeof colores[k] === 'string');", cambia: "export const coloresCompletos = (colores) => colores !== null && COLORES_DE_UN_TEMA.some((k) => typeof colores[k] === 'string');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const coloresCompletos = (colores) => colores !== null && COLORES_DE_UN_TEMA.every((k) => typeof colores[k] === 'string');", cambia: "export const coloresCompletos = (colores) => colores !== null && COLORES_DE_UN_TEMA.every((k) => typeof colores[k] !== 'string');", pruebas: ["./reglas.test.js"] },
];
