# cargar-foto (bridge)

`POST /api/issues/csv?name=<fichero>`, con el CSV de la consulta de Remedy tal cual en el cuerpo: lo lee por trozos y guarda la foto de las issues en `<workspace>/issues/foto.json` de este ordenador; el CSV no se copia ni sale de aquí. Sin Remedy configurado (ni el Sandbox encendido), la foto sale de ese CSV, que carga a mano el equipo desde la vista Issues; con Remedy, sale de Remedy y un CSV se rechaza, porque no cambiaría nada de lo que se ve.

De cada fila saca la issue con `issueDe`, del compartido (`compartido/issue.js`): ver qué lleva en el [README de incidencias](../README.md#compartido).

Cuentan las del grupo AYS SOPORTE abiertas (Asignada, En curso, Pendiente) y las resueltas o cerradas en la semana anterior a la foto; las resueltas de hace más de un mes ni se guardan en memoria. La hora de la foto es la del dato más reciente del fichero. La foto se escribe en un fichero aparte y se cambia de golpe, así que quien la lee no ve una a medias.

Si el CSV no vale, lo sigue leyendo hasta el final sin procesarlo, para que quien lo envía reciba la respuesta y no un corte, y no guarda nada. Mientras se carga uno, otro se rechaza.

| Respuesta | Cuándo |
|---|---|
| 200 `{ meta: { file, taken, issues } }` | Guardada: el nombre del fichero, la hora de la foto y cuántas issues tiene |
| 400 «Elige un fichero .csv.» | El nombre no acaba en `.csv`, lleva rutas o pasa de 200 caracteres |
| 400 «Ese CSV no es el de la consulta de incidencias: le falta …» | Le faltan columnas de la consulta, que se dicen |
| 400 «Ese CSV no tiene incidencias del grupo AYS SOPORTE.» | No hay ninguna del grupo |
| 409 «Las issues salen de Remedy (⚙️ Configuración → Conexiones): para usar un CSV, deja Remedy sin configurar y el Sandbox apagado.» | Hay Remedy configurado o el Sandbox encendido |
| 409 «Ya se está cargando un CSV: espera a que termine.» | Hay otra carga en marcha |
| 500 «Error interno.» | No se puede escribir la foto (el motivo, solo en el registro del bridge) |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaCargarFoto(fichero, remedy)`, desde `server/index.js`, con el fichero de la foto y el cliente de Remedy (`remedy/client.js`, del que solo mira si hay conexión), que le pasa `POST /api/issues/csv`.

## De qué depende

- El disco: la carpeta de la foto.
- Dato ajeno: si hay conexión con Remedy, por el cliente que le pasa la composición.
- Compartido de incidencias: la issue de una fila (`compartido/issue.js`, `issueDe`) y, de `compartido/constantes.js`, el grupo, los estados abiertos y hechos y los días de las resueltas.
- Compartido global: `shared/http.js` (`json` y `failed`), `shared/csv.js` (`csvReader` e `isCsvName`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`carpetaTemporal`, `servirComo`, `fila`, `remedyFalso`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.
