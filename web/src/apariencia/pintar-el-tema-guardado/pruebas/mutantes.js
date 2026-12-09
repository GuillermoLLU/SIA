export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "return JSON.parse(texto);", cambia: "return texto;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "return null;", cambia: "return {};", pruebas: ["./reglas.test.js"] },
];
