export const MUTANTES = [
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id !== id) || TEMAS[0];", pruebas: ["./temas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) && TEMAS[0];", pruebas: ["./temas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[1];", pruebas: ["./temas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const elOtroTema = (id) => TEMAS.find((t) => !t.dark === !!temaDe(id).dark);", cambia: "export const elOtroTema = (id) => TEMAS.find((t) => !t.dark !== !!temaDe(id).dark);", pruebas: ["./temas.test.js"] },
];
