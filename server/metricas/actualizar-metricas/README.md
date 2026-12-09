# actualizar-metricas (bridge)

`POST /api/metrics/update`: pide a Snowflake las incidencias de Remedy nuevas o cambiadas desde la última actualización, las guarda en el repositorio local, pide a Jira los tickets que faltan y calcula el informe, `{ meta, counts, jira }`: `counts` son las nuevas, actualizadas, idénticas y conservadas (más antiguas que lo guardado), y `jira`, cuándo se trajo, cuántos tickets hay y, si no se pudo, por qué. Su mitad web, la comprobación antes de empezar, la capa con su avance y el aviso al acabar, es [actualizar-metricas](../../../web/src/metricas/actualizar-metricas/).

- **Qué pide:** sin nada guardado, todo desde el 1 de enero de 2025 (para comparar con el año anterior); con datos, desde la apertura más antigua guardada y lo modificado desde la última modificación menos 6 horas (Snowflake carga Remedy cada hora y puede llegar tarde; pedir de más no cambia nada). Con la base vacía, el cuerpo `{ from, to }` (AAAA-MM-DD) pide solo ese periodo, los dos días incluidos; con datos, se ignora. Las fechas van por binds.
- **Snowflake** (`snowflake.js`): se conecta con el usuario de cada persona por SSO (el navegador la primera vez; el token queda en la caché del sistema, SIA no guarda contraseñas), fija el formato de las fechas con milisegundos y trae las filas como texto. Fuera de la VPN, sin usuario o sin el conector, lo dice antes de abrir nada. Sus errores salen en lo que se puede hacer (actualizar SIA, el rol, el warehouse, los certificados, la VPN); sin certificados, relee los del sistema para que la siguiente valga sin reiniciar.
- **Jira** (`jira.js`): pide, por lotes de 100 y luego una a una, de ocho en ocho, las que no salen (un ticket movido de proyecto), las claves que no se tienen, las que seguían sin resolver, las que no se sabe si cambiaron de equipo o de cuál a cuál, y las de ITSMECOM sin equipo; con historial de cambios, las que lo necesitan. Las que Jira no conoce no se vuelven a pedir. Sin Jira configurado o sin respuesta, el informe sale igual y `jira.message` dice por qué.
- **Una a la vez y cancelable:** con otra carga en marcha, 409; mientras descarga se puede cancelar (no entra nada y se cierra la conexión); guardado lo descargado, ya no.
- **Registro:** apunta cuánto tardó cada fase, lo traído, lo quitado por salir del grupo y lo de Jira; y si no entra, por qué.

| Respuesta | Cuándo |
|---|---|
| 200 `{ meta, counts, jira }` | Actualizada |
| 400 | Sin usuario de Snowflake, un periodo que no vale, un cuerpo que no es JSON o unos datos que no son los de la consulta |
| 409 | Ya hay una carga en marcha, o se ha cancelado |
| 503 | Snowflake no responde o lo rechaza, con lo que hay que hacer (y `code: 'vpn'` o `'certs'` para el aviso de red del cliente) |
| 401 / 403 / 423 | Sin sesión, sin la vista Métricas o con el candado echado (router) |

## Cómo se invoca

`rutaActualizarMetricas({ carga, copia, repositorio, snowflake, jira, ahora, registrar })`, desde `server/index.js`, con las piezas del compartido, `crearSnowflake({ cargarConector, configuracion, ayudaDeCertificados, releerCertificados, enLaVpn, registrar })` y `crearJira({ configuracion, fetch })`.

## De qué depende

- Snowflake (`snowflake-sdk`, que carga la composición) y Jira (su API REST con el token de cada persona), los dos de fuera.
- Compartido de métricas: la carga en curso, la copia, el repositorio local y sus constantes (el grupo y el proyecto con muchos equipos).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`), `shared/certs.js` (`isCertError`), `shared/client-network.js` (`clientNetworkError`) y `shared/jira-rest.js` (la hora de Madrid de las fechas de Jira, sus errores explicados y el campo de equipo, que comparte con los escalados de Issues).
- Dato ajeno: la configuración personal de Snowflake y de Jira (`~/.sia/config.json`, de `config`), que le da la composición.
- La plantilla de la consulta, el formato de las fechas y la validación del periodo son copia de los de [construir-sql](../construir-sql/), y el aviso de fuera de la VPN, del de [comprobar-snowflake](../comprobar-snowflake/): si cambia uno, cambia el otro.
- Solo en las pruebas: un Snowflake y un Jira falsos para la actualización y servir su ruta (`pruebas/ayudantes.js`), el conector de Snowflake falso (`pruebas/ayudantes-snowflake.js`), la API de Jira falsa (`pruebas/ayudantes-jira.js`) y sus datos, con la consulta entera que se espera para la primera carga (`pruebas/constantes.js`); de métricas, `abrirMetricas`, `filaDeRemedy`, `INCIDENCIA`, `servirRuta`, el formato de los datos (`FORMATO`), el nombre de la copia (`NOMBRE_DE_LA_COPIA`), cada cuántas incidencias cede el turno el cálculo (`LOTE_DEL_CALCULO`) y el arnés de e2e (`abrirConMetricas`, con el conector de Snowflake falso); del global, `pedir`, `E2E`.
