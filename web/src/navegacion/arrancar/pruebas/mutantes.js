export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "export const quiereElDock = (y, alto) => y <= alto && y > alto - BORDE_PX;", cambia: "export const quiereElDock = (y, alto) => y <= alto || y > alto - BORDE_PX;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const quiereElDock = (y, alto) => y <= alto && y > alto - BORDE_PX;", cambia: "export const quiereElDock = (y, alto) => y < alto && y > alto - BORDE_PX;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const quiereElDock = (y, alto) => y <= alto && y > alto - BORDE_PX;", cambia: "export const quiereElDock = (y, alto) => y <= alto && y >= alto - BORDE_PX;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const quiereElDock = (y, alto) => y <= alto && y > alto - BORDE_PX;", cambia: "export const quiereElDock = (y, alto) => y <= alto && y > alto + BORDE_PX;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const pasosDe = (primero) => (primero === 'hero' ? PASOS_DE_LA_PORTADA : SIN_PORTADA);", cambia: "export const pasosDe = (primero) => (primero !== 'hero' ? PASOS_DE_LA_PORTADA : SIN_PORTADA);", pruebas: ["./reglas.test.js"] },
];
