export const MUTANTES = [
  { fichero: "../ayudantes.js", busca: "const permisos = acceso?.perms || null;", cambia: "const permisos = acceso?.perms && null;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "const permisos = acceso?.perms || null;", cambia: "const permisos = acceso.perms || null;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "lab: puedeVer(persona, 'lab') && !!permisos?.lab,", cambia: "lab: puedeVer(persona, 'lab') || !!permisos?.lab,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "lab: puedeVer(persona, 'lab') && !!permisos?.lab,", cambia: "lab: puedeVer(persona, 'lab') && !!permisos.lab,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "admin: puedeVer(persona, 'admin') && !!permisos?.admin,", cambia: "admin: puedeVer(persona, 'admin') || !!permisos?.admin,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "admin: puedeVer(persona, 'admin') && !!permisos?.admin,", cambia: "admin: puedeVer(persona, 'admin') && !!permisos.admin,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "links: puedeVer(persona, 'links') && !!acceso,", cambia: "links: puedeVer(persona, 'links') || !!acceso,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "linksEdit: puedeVer(persona, 'links') && !!permisos?.links,", cambia: "linksEdit: puedeVer(persona, 'links') || !!permisos?.links,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "linksEdit: puedeVer(persona, 'links') && !!permisos?.links,", cambia: "linksEdit: puedeVer(persona, 'links') && !!permisos.links,", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada && ahora - ultima >= SEGUIDAS_MS;", cambia: "export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada || ahora - ultima >= SEGUIDAS_MS;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada && ahora - ultima >= SEGUIDAS_MS;", cambia: "export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada && ahora - ultima > SEGUIDAS_MS;", pruebas: ["./reglas.test.js"] },
  { fichero: "../ayudantes.js", busca: "export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada && ahora - ultima >= SEGUIDAS_MS;", cambia: "export const tocaRevisar = (bloqueada, ahora, ultima) => !bloqueada && ahora + ultima >= SEGUIDAS_MS;", pruebas: ["./reglas.test.js"] },
];
