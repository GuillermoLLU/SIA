# comprobar-asignado (bridge)

`GET /api/users/remedy?name=`: dice si un nombre de SIA se vincula con un asignado de Remedy, para que quien da de alta a una persona sepa si le saldrán sus issues en la mesa. Pide sesión y la vista Personas (people), que aplica el router.

Un nombre se vincula con un asignado de la foto de Remedy si trae al menos dos palabras (de dos letras o cifras o más) y todas están en el asignado, sin mirar el orden, las mayúsculas ni las tildes: es la misma regla con la que la mesa decide qué issues son de cada persona. Con un solo asignado que coincide, da su nombre; con varios, solo cuántos son, sin sus nombres; con ninguno, cero. No da cuántas issues tiene nadie.

| Respuesta | Cuándo |
|---|---|
| 200 `{ taken, matches, name }` | Con la foto: cuándo es (`taken`), cuántos asignados coinciden y, si es uno, su nombre (si no, `null`) |
| 200 `{ taken: null, matches: 0, name: null }` | Sin foto de Remedy cargada |
| 400 | Sin nombre, vacío, solo con espacios o de más de 80 caracteres (un emoji cuenta como uno), con el motivo; no lee la foto |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| 500 | La foto no se puede leer (p. ej. no es JSON), sin detalles |

## Cómo se invoca

`rutaComprobarAsignado(ficheroDeLaFoto)`, desde `server/index.js`, que le pasa `GET /api/users/remedy` y la ruta del fichero de la foto de las issues (`<workspace>/issues/foto.json`). Lee el nombre de la consulta de la propia petición.

## De qué depende

- Dato ajeno (incidencias): la foto de las issues de Remedy, que carga [cargar-foto](../../incidencias/cargar-foto/). La lee con su propio acceso, del fichero, en cada petición; solo usa el asignado (`assignee`) de cada issue y cuándo se tomó la foto.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`); y el compartido de acceso, solo en las pruebas: `compartido/pruebas/constantes.js` (`GESTOR`).

Cómo se comparan los nombres (`ayudantes-nombre.js`: `palabras` y `mismoNombre`) es una copia de la del compartido de incidencias del bridge (`compartido/ayudantes-nombre.js`), que usa la mesa: es de otro dominio y no se importa.

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: qué nombre vale y el vínculo, con sus límites; `nombre.test.js`: las palabras y el mismo nombre), con mutantes (`mutantes.js`); leer la foto con ficheros temporales (`foto.test.js`); la ruta con una foto temporal (`rutas.test.js`); y el e2e con el bridge de verdad y la foto en su workspace (`comprobar-asignado.e2e.js`), que también prueba el 403 sin la vista Personas.
