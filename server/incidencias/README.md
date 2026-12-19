# incidencias (bridge)

La mitad del bridge del dominio incidencias: las issues del servicio que trabaja el equipo. La foto de las issues (de momento, del CSV de la consulta de Remedy), la mesa de cada persona con lo medido en SIA y los escalados de todo el equipo con su Jira, coger, devolver, pasar a su mesa y traspasar issues, sus notas, la recurrencia (la relación de una padre con sus hijas, vincular a un grupo, crear uno y sus notas), Resolver y Escalar con sus borradores, el Backlog y las reglas de priorización. Lo que pasa con una issue dentro de SIA lo guarda la base de la instancia (`platform_*`); la foto y los borradores, este ordenador. La mitad web está en [web/src/incidencias](../../web/src/incidencias/): la mesa, la pantalla de trabajo de una issue con sus acciones, el Backlog y Priorización.

| Feature | Entrada |
|---|---|
| [cargar-foto](cargar-foto/) | `POST /api/issues/csv?name=` |
| [ver-mesa](ver-mesa/) | `GET /api/issues` |
| [vigilar-los-jira](vigilar-los-jira/) | Los Jira de los escalados, al arrancar y cada media hora |
| [mirar-los-jira](mirar-los-jira/) | `POST /api/issues/escalations/check` |
| [listar-companeros](listar-companeros/) | `GET /api/issues/teammates` |
| [buscar-issue](buscar-issue/) | `GET /api/issues/search?q=` |
| [coger-siguiente](coger-siguiente/) | `POST /api/issues/next` |
| [ver-issue](ver-issue/) | `GET /api/issues/:id` |
| [ver-seguimiento](ver-seguimiento/) | `GET /api/issues/:id/timeline` |
| [devolver-a-la-cola](devolver-a-la-cola/) | `POST /api/issues/:id/release` |
| [pasar-a-mi-mesa](pasar-a-mi-mesa/) | `POST /api/issues/:id/take` |
| [traspasar-issue](traspasar-issue/) | `POST /api/issues/:id/transfer` |
| [anotar-issue](anotar-issue/) | `POST /api/issues/:id/notes` |
| [traspasar-varias](traspasar-varias/) | `POST /api/issues/transfer` |
| [anotar-varias](anotar-varias/) | `POST /api/issues/notes` |
| [editar-nota](editar-nota/) | `PUT /api/issues/:id/notes/:nota` |
| [buscar-recurrencia](buscar-recurrencia/) | `GET /api/issues/:id/recurrence` |
| [hijas-por-resolver](hijas-por-resolver/) | `GET /api/issues/:id/children` |
| [anadir-al-grupo](anadir-al-grupo/) | `POST /api/issues/:id/recurrence/add` |
| [vincular-a-grupo](vincular-a-grupo/) | `POST /api/issues/:id/recurrence/join` |
| [crear-grupo](crear-grupo/) | `POST /api/issues/:id/recurrence/group` |
| [anotar-sin-recurrencia](anotar-sin-recurrencia/) | `POST /api/issues/:id/recurrence/none` |
| [anotar-antecedentes](anotar-antecedentes/) | `POST /api/issues/:id/recurrence/background` |
| [quitar-relacion](quitar-relacion/) | `DELETE /api/issues/:id/links` |
| [abrir-resolver](abrir-resolver/) | `GET /api/issues/:id/resolve` |
| [resolver-issue](resolver-issue/) | `POST /api/issues/:id/resolve` |
| [guardar-borrador-de-resolver](guardar-borrador-de-resolver/) | `PUT /api/issues/:id/draft` |
| [adjuntar-imagen](adjuntar-imagen/) | `PUT /api/issues/:id/draft/file` |
| [ver-imagen](ver-imagen/) | `GET /api/issues/:id/draft/file/:n` |
| [quitar-imagen](quitar-imagen/) | `DELETE /api/issues/:id/draft/file/:n` |
| [abrir-escalar](abrir-escalar/) | `GET /api/issues/:id/escalate` |
| [escalar-issue](escalar-issue/) | `POST /api/issues/:id/escalate` |
| [guardar-borrador-de-escalar](guardar-borrador-de-escalar/) | `PUT /api/issues/:id/escalate/draft` |
| [ver-backlog](ver-backlog/) | `GET /api/backlog?rule=` |
| [listar-equipo-de-issues](listar-equipo-de-issues/) | `GET /api/backlog/people` |
| [ver-issue-del-backlog](ver-issue-del-backlog/) | `GET /api/backlog/:id` |
| [asignar-issue](asignar-issue/) | `POST /api/backlog/:id/assign` |
| [listar-reglas-de-priorizacion](listar-reglas-de-priorizacion/) | `GET /api/backlog/rules` |
| [crear-regla](crear-regla/) | `POST /api/backlog/rules` |
| [editar-regla](editar-regla/) | `PUT /api/backlog/rules/:id` |
| [borrar-regla](borrar-regla/) | `DELETE /api/backlog/rules/:id` |

`server/index.js` reparte `/api/issues` y `/api/backlog` por método y forma de la ruta a la de cada feature (`rutaPorForma`, de `server/ayudantes-composicion.js`): primero tal cual; si no es de ninguna, con la primera parte como id y las que son cifras como número, y si tampoco, con la segunda parte como id (el de una regla); lo que no es de ninguna da 404. Las de Issues exigen la vista Issues y las del Backlog, la vista Backlog (el router). Con la carpeta de las issues del workspace crea la foto (`foto.json`), que da a las que la leen, a [cargar-foto](cargar-foto/) como fichero, y a abrir-chat-de-issue (del asistente) y a [comprobar-asignado](../acceso/comprobar-asignado/) (de acceso) también como fichero, para que cada una la lea por su cuenta; abre la BBDD local de borradores (`borradores.sqlite`) y se la da, con la foto y el cliente de la base de la instancia, a las de Resolver y Escalar; arranca [vigilar-los-jira](vigilar-los-jira/) con la foto y el Jira de prueba (`jira-prueba.json`) y da lo que ve a [ver-mesa](ver-mesa/) y su `mirar` a [mirar-los-jira](mirar-los-jira/); y a ver-mesa le da, además, la lectura de la configuración personal.

## Compartido

- `foto.js`: `crearFoto(fichero)` → `{ leer, buscar }`, la foto de las issues: `leer()` da `{ taken, issues }` (vacía si no hay foto o no se puede leer) y la vuelve a leer del fichero solo si ha cambiado (otro fichero, otra hora u otro tamaño); `buscar(id)`, una issue de la foto o `null`. La crea la composición y la usan casi todas las features; `buscar`, ver-issue, `origen.js` y `ayudantes-mia.js`.
- `breve.js`: `breve(issue)`, lo de una issue que va en una fila, sin lo largo. La usan ver-mesa, buscar-issue y ver-backlog.
- `cola.js`: `cola(issues, cogidas, ahora, criterios)`, los ids de las libres (Asignada, sin responsable en Remedy y sin coger en SIA) en el orden de unos criterios: el primero manda y los demás desempatan, y a igualdad en todo, la más antigua. Los criterios son un catálogo cerrado (`constantes-criterios.js`: `CRITERIOS`, con su texto, que usan también listar-reglas-de-priorizacion, crear-regla y editar-regla; la base lo repite en `platform.known_criteria()`), cada uno con su comparador (`ayudantes-criterios.js`); uno desconocido no cuenta. La usan ver-mesa, coger-siguiente y ver-backlog.
- `reglas.js`: `cargarReglas(platform, jwt)`, las reglas de priorización de la base, con la básica primero (si la base aún no la tiene, la de serie, `REGLA_BASICA`), y `reglaPorId(reglas, id)`, la pedida o, si no existe, la básica. La usan ver-mesa, coger-siguiente, ver-backlog y, la primera, listar-reglas-de-priorizacion.
- `es-mia.js`: `esMia(issue, yo, cogidas)`, si una issue es de alguien: la ha cogido en SIA o es su responsable en Remedy, porque todas las palabras de su nombre, sin tildes y de dos letras o más, están en el asignado (`ayudantes-nombre.js`). La usan ver-mesa, coger-siguiente, hijas-por-resolver y `ayudantes-mia.js`.
- `origen.js`: `paraSusOrigenes(issues, grupos)`, solo las de los orígenes (SGA o SISU) que lleva alguien, que son los proyectos de su base con ese nombre, sin importar mayúsculas ni espacios (sin la lista, no se filtra), y `origenParaLaBase(foto, id)`, el origen de una issue de la foto para la base, que solo deja que la lleve quien lo conoce (si ya no está en la foto, sin origen). Y `origenesDe(foto, ids)`, el origen de cada issue de la lista, para la base. La primera la usan ver-mesa, coger-siguiente, ver-backlog y ver-issue-del-backlog; la segunda, pasar-a-mi-mesa, traspasar-issue, traspasar-varias y asignar-issue; la tercera, vincular-a-grupo, crear-grupo y anadir-al-grupo.
- `resoluble.js` y `escalable.js`: `issueResoluble(piezas, quien, id)` e `issueEscalable(piezas, quien, id)`, la issue de la foto si es de quien llama (`ayudantes-mia.js`) y se puede resolver (abierta) o escalar (Asignada, En curso o Resuelta); si no, el error con su estado. La primera la usan las seis de Resolver; la segunda, las tres de Escalar. hijas-por-resolver usa directamente `issueMia` (`ayudantes-mia.js`), para comprobar que la padre es de quien llama.
- `borradores.js`: la BBDD local de borradores de Resolver y de Escalar, un SQLite en este ordenador. `abrirBorradores(fichero)` la abre, con sus tablas, y pone al día una de antes (el idioma, el paso, las imágenes numeradas y la categoría de cierre; el adjunto único de antes pasa a ser la imagen 1); si no se puede abrir, lo dice en el registro y da `null`, y el bridge arranca igual. `escribirEnBorradores(db, escribir)` da lo que escribe o un 503 si no hay BBDD o no se puede guardar, y `intentarEnBorradores(db, hacer)`, lo que hace o, si falla o no hay BBDD, `null`, porque el borrador es una ayuda y leerlo o borrarlo no impide nada. La abre la composición y la usan las de Resolver y Escalar, cada una con sus consultas.
- `constantes-categorias.js`: `CATEGORIAS_DE_CIERRE`, la lista cerrada de categorías de cierre de Resolver, con su id y su texto; de momento, tres provisionales hasta tener la definitiva. La usan abrir-resolver, que la da a la web, y guardar-borrador-de-resolver y resolver-issue, que solo admiten una de ella.
- `notas-del-metodo.js`: `notasDelMetodo(critica, mas)`, las notas del método por orden (situación inicial; en una crítica, la evaluación de mayor incidente; recurrencia, antecedentes y análisis, y las que se pidan detrás), y `ultimaDeCada(worklog)`, la última nota de trabajo de cada etiqueta, sin ella; la etiqueta, con o sin tilde (`ayudantes-notas.js`, `constantes-notas.js`). La usan abrir-resolver, resolver-issue, abrir-escalar y escalar-issue.
- `con-notas-de-sia.js`: `conNotasDeSia(platform, accessToken, issue)`, la issue con sus notas de trabajo de Remedy y las del método guardadas en SIA (`platform_issue_notes`, sin las privadas) juntas por hora, cada una como una de Remedy: al minuto en hora de Madrid, su autor y su texto con la etiqueta (`notas-de-sia.js`, `juntarNotas`, y `ayudantes-notas-de-sia.js`). Así las notas que deja SIA, como las de recurrencia y antecedentes, cuentan para escalar y resolver. La usan abrir-resolver, resolver-issue, abrir-escalar y escalar-issue.
- `familia.js`: `familiaDe(id, issues)`, la familia de una issue, solo de Remedy: la raíz (la padre de la que cuelga o, si no cuelga de ninguna, ella misma) y sus hijas, por el campo `related` de la foto, cada una una sola vez, o `null` si no tiene hijas. Cada una lleva su estado y su centro si está en la foto o, si no, solo su código (`ayudantes-familia.js`). SIA no guarda relaciones: las que hace o quita quedan pendientes en Remedy. La usan ver-issue, vincular-a-grupo, crear-grupo, anadir-al-grupo, anotar-antecedentes y quitar-relacion; hijas-por-resolver y quitar-relacion usan sus enlaces y hijas-por-resolver, las hijas de una padre (`ayudantes-familia.js`: `enlacesDe` e `hijasDe`).
- `llamadas.js`: lo que las relaciones piden a la base con sus funciones de siempre: `notaInterna(id, etiqueta, texto)`, una nota interna con su etiqueta (`platform_add_issue_note`); `titularDe(cogidas, id)` y `quienTiene(cogidas, id)`, quién tiene una issue en SIA; y `pasosParaPasar(id, { a, yo, tiene, motivo, origen })`, las llamadas para que una issue pase a alguien: ninguna si ya la tiene, cogerla (`platform_claim_next_issue` si está libre, `platform_take_issue` si es de otro) y, si va a otra persona, traspasarla con su motivo (`platform_transfer_issue`). La usan vincular-a-grupo, crear-grupo, anadir-al-grupo, anotar-antecedentes y quitar-relacion.
- `en-orden.js`: `enOrden(platform, jwt, llamadas)`, las llamadas a la base una detrás de otra; si una falla, para ahí y da su error. La usan las mismas.
- `candidatas.js`: `candidatasDe(issue, issues, cogidas)`, las candidatas del asistente de recurrencia, todas de la foto: las padres abiertas de cualquier módulo y centro (`parents`), las abiertas sin familia del mismo módulo, la categorización de nivel 3 (`loose`), y todas las cerradas del mismo módulo, de cualquier centro y estén o no en un grupo (`history`); sin módulo, solo las padres, cada una con su ficha: lo suyo, cuántas hijas tiene, su Jira y quién la tiene en SIA (`ayudantes-candidatas.js`); y el grupo de la issue (`group`): la ficha de la padre de su familia, sea ella misma o la padre de la que cuelga, o `null` si no está en ninguna o la padre no está en la foto. La usan buscar-recurrencia, vincular-a-grupo, crear-grupo, anadir-al-grupo y anotar-antecedentes.
- `con-texto.js`: `conTexto(valor)`, si es un texto con algo más que espacios. La usan traspasar-issue, traspasar-varias, anotar-issue, anotar-varias, editar-nota, crear-grupo, resolver-issue, escalar-issue, crear-regla y editar-regla.
- `es-objeto.js`: `esObjeto(valor)`, si lo que llega es un objeto. La usan resolver-issue, guardar-borrador-de-resolver, adjuntar-imagen, escalar-issue y guardar-borrador-de-escalar.
- `constantes.js`: la forma del id de una issue (`INC` y cifras) y los avisos de lo que no existe o ya no está en la foto, que usan las rutas con id (la forma del id, también traspasar-varias y anotar-varias, para cada issue de su lista); el tope de los textos de Resolver y Escalar (20.000) y sus avisos, que usan sus validaciones; el peso de cada criticidad (`CRITICIDAD`), que usan crear-grupo e hijas-por-resolver para ordenar; los estados abiertos (`ABIERTAS`), que usa hijas-por-resolver; y lo que usa el propio compartido.

En `pruebas/` están sus propias pruebas, con sus mutantes, y lo que comparten las de las features:

- `ayudantes.js`: la carpeta temporal (`carpetaTemporal`), una issue de prueba (`issue`), una foto con unas issues (`fotoCon`) o la foto fija de `foto.json` (`fotoFija`), la base de la instancia falsa, que apunta con qué JWT, a qué función y con qué argumentos se le llama (`plataformaFalsa`), una ruta servida con quien llama ya resuelto, como hace el router (`servirComo`), y una BBDD de borradores temporal (`borradoresEn`).
- `ayudantes-e2e.js`: `abrirConIncidencias(t, { usuario, issues, plataforma, jira, reglas })`, el bridge de verdad (con `abrirBridge`, del compartido global) con esa foto, ese Jira de prueba y la instancia falsa de las issues (`plataforma-falsa.js`, que se carga con `--import` en el proceso del bridge sobre la del compartido global y responde a cada función de las issues con lo que se le dé, `ayudantes-plataforma.js`); da además la dirección de la API, el HOME del bridge y a qué funciones de la base ha llamado, con qué argumentos.
- `constantes.js`: quién llama en las pruebas (Ana, con Issues y Backlog y los dos orígenes) y Luis, la base de una issue de prueba, la hora de la foto, lo que responde la instancia falsa y un PNG de verdad en base64 (`PNG`, para adjuntar-imagen, ver-imagen y quitar-imagen).

## Quién puede qué

Cada ruta va con el JWT de quien llama: la base de la instancia decide, por sus funciones, qué puede hacer cada persona y con qué issue (que sea suya para devolverla o traspasarla, que conozca su origen para llevarla, que la nota sea suya para editarla, que la issue sea suya para vincularla a un grupo, crear uno o quitar una relación, que solo quien tiene Backlog guarde o borre reglas). El bridge comprueba además, antes de ir a la base, lo que llega (la forma del id, los campos y sus topes) y, en Resolver y Escalar, que la issue sea de quien llama y esté en un estado que lo permita, porque esas dos no pasan aún por la base.
