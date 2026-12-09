export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "export const etiquetaDelBoton = (tema) => (tema.dark ? 'Modo claro' : 'Modo oscuro');", cambia: "export const etiquetaDelBoton = (tema) => (tema.dark ? 'Modo oscuro' : 'Modo claro');", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const modoDe = (tema) => (tema.dark ? 'dark' : 'light');", cambia: "export const modoDe = (tema) => (tema.dark ? 'light' : 'dark');", pruebas: ["./reglas.test.js"] },
];
