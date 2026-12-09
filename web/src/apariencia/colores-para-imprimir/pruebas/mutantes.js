export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "const actual = temaDe(id), claro = actual.dark ? elOtroTema(actual.id) : actual;", cambia: "const actual = temaDe(id), claro = actual;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join('; ');", cambia: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join(';');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}: ${v}`).join('; ');", cambia: "return Object.entries(variablesDe(claro.ui)).map(([k, v]) => `${k}:${v}`).join('; ');", pruebas: ["./reglas.test.js"] },
];
