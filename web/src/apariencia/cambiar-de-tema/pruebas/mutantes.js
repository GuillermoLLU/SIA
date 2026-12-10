export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "export const etiquetaDelBoton = (tema) => (tema.dark ? 'Modo claro' : 'Modo oscuro');", cambia: "export const etiquetaDelBoton = (tema) => (tema.dark ? 'Modo oscuro' : 'Modo claro');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const modoDe = (tema) => (tema.dark ? 'dark' : 'light');", cambia: "export const modoDe = (tema) => (tema.dark ? 'light' : 'dark');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id !== id) || TEMAS[0];", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) && TEMAS[0];", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];", cambia: "export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[1];", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes-temas.js", busca: "export const elOtroTema = (id) => TEMAS.find((t) => !t.dark === !!temaDe(id).dark);", cambia: "export const elOtroTema = (id) => TEMAS.find((t) => !t.dark !== !!temaDe(id).dark);", pruebas: ["./reglas.test.js"] },
];
