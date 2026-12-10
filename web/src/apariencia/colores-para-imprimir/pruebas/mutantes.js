export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "const actual = temaDe(id), claro = actual.dark ? elOtroTema(actual.id) : actual;", cambia: "const actual = temaDe(id), claro = actual;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join('; ');", cambia: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join(';');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join('; ');", cambia: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}:${v}`).join('; ');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id !== id) || TEMAS[0];", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) && TEMAS[0];", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[1];", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const elOtroTema = (id) => TEMAS.find((t) => !t.dark === !!temaDe(id).dark);", cambia: "export const elOtroTema = (id) => TEMAS.find((t) => !t.dark !== !!temaDe(id).dark);", pruebas: ["./reglas.test.js"] },
];
