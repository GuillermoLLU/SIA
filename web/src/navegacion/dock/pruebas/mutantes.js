export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "export const llevaDock = (persona) => destinos(persona).length > 1;", cambia: "export const llevaDock = (persona) => destinos(persona).length >= 1;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const llevaDock = (persona) => destinos(persona).length > 1;", cambia: "export const llevaDock = (persona) => destinos(persona).length > 2;", pruebas: ["./reglas.test.js"] },
];
