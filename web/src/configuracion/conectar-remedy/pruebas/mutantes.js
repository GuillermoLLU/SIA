const R = ['./reglas.test.js'];
const F = '../ayudantes.js';

export const MUTANTES = [
  { fichero: F, busca: "url.trim().replace(/\\/+$/, '')", cambia: 'url.trim()', pruebas: R },
  { fichero: F, busca: 'url.trim().replace', cambia: 'url.replace', pruebas: R },
  { fichero: F, busca: 'user: usuario.trim()', cambia: 'user: usuario', pruebas: R },
  { fichero: F, busca: "url: configuracion.remedy?.baseUrl || ''", cambia: "url: configuracion.remedy?.baseUrl", pruebas: R },
  { fichero: F, busca: "usuario: configuracion.remedy?.user || ''", cambia: "usuario: configuracion.remedy?.user", pruebas: R },
  { fichero: F, busca: "contrasena: configuracion.remedy?.password || ''", cambia: "contrasena: configuracion.remedy?.password", pruebas: R },
  { fichero: F, busca: 'configuracion.remedy?.baseUrl', cambia: 'configuracion.remedy.baseUrl', pruebas: R },
];
