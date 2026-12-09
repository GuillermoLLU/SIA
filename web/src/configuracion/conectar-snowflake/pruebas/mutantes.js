export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "export const usuarioDe = (configuracion) => configuracion.snowflake?.user || '';", cambia: "export const usuarioDe = (configuracion) => configuracion.snowflake?.user && '';", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const usuarioDe = (configuracion) => configuracion.snowflake?.user || '';", cambia: "export const usuarioDe = (configuracion) => configuracion.snowflake.user || '';", pruebas: ["./reglas.test.js"] },
];
