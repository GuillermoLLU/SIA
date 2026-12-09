export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "export const usuarioDe = (configuracion) => configuracion.snowflake?.user || '';", cambia: "export const usuarioDe = (configuracion) => configuracion.snowflake?.user && '';", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const usuarioDe = (configuracion) => configuracion.snowflake?.user || '';", cambia: "export const usuarioDe = (configuracion) => configuracion.snowflake.user || '';", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const demasiadoLargo = (usuario) => usuario.trim().length > MAXIMO_DEL_USUARIO;", cambia: "export const demasiadoLargo = (usuario) => usuario.trim().length >= MAXIMO_DEL_USUARIO;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const demasiadoLargo = (usuario) => usuario.trim().length > MAXIMO_DEL_USUARIO;", cambia: "export const demasiadoLargo = (usuario) => usuario.length > MAXIMO_DEL_USUARIO;", pruebas: ["./reglas.test.js"] },
];
