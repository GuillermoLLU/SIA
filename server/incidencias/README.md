# incidencias (bridge)

La mitad del bridge del dominio incidencias: las issues del servicio que trabaja el equipo. La foto de las issues (de momento, del CSV de la consulta de Remedy), la mesa de cada persona con lo medido en SIA y los escalados de todo el equipo con su Jira, coger, devolver, pasar a su mesa y traspasar issues, sus notas, Resolver y Escalar con sus borradores, el Backlog y las reglas de priorización. Lo que pasa con una issue dentro de SIA lo guarda la base de la instancia (`platform_*`); la foto y los borradores, este ordenador. La mitad web está en [web/src/incidencias](../../web/src/incidencias/): la mesa, la pantalla de trabajo de una issue con sus acciones, el Backlog y Priorización.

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
| [abrir-resolver](abrir-resolver/) | `GET /api/issues/:id/resolve` |
| [sugerir-categoria](sugerir-categoria/) | `GET /api/issues/:id/resolve/suggestion` |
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

`server/index.js` reparte `/api/issues` y `/api/backlog` por método y forma de la ruta a la de cada feature (`rutaPorForma`, de `server/ayudantes-composicion.js`): primero tal cual; si no es de ninguna, con la primera parte como id y las que son cifras como número, y si tampoco, con la segunda parte como id (el de una regla); lo que no es de ninguna da 404. Las de Issues exigen la vista Issues y las del Backlog, la vista Backlog (el router). Con la carpeta de las issues del workspace crea la foto (`foto.json`), que da a las que la leen, a [cargar-foto](cargar-foto/) como fichero y a abrir-chat-de-issue (del asistente) también como fichero, para que la lea ella; abre la BBDD local de borradores (`borradores.sqlite`) y se la da, con la foto y el cliente de la base de la instancia, a las de Resolver y Escalar; arranca [vigilar-los-jira](vigilar-los-jira/) con la foto y el Jira de prueba (`jira-prueba.json`) y da lo que ve a [ver-mesa](ver-mesa/) y su `mirar` a [mirar-los-jira](mirar-los-jira/); y a ver-mesa le da, además, la lectura de la configuración personal.

## Compartido

- `foto.js`: `crearFoto(fichero)` → `{ leer, buscar }`, la foto de las issues: `leer()` da `{ taken, issues }` (vacía si no hay foto o no se puede leer) y la vuelve a leer del fichero solo si ha cambiado (otro fichero, otra hora u otro tamaño); `buscar(id)`, una issue de la foto o `null`. La crea la composición y la usan casi todas las features; `buscar`, ver-issue, `origen.js` y `ayudantes-mia.js`.
- `breve.js`: `breve(issue)`, lo de una issue que va en una fila, sin lo largo. La usan ver-mesa, buscar-issue, ver-issue y ver-backlog.
- `cola.js`: `cola(issues, cogidas, ahora, criterios)`, los ids de las libres (Asignada, sin responsable en Remedy y sin coger en SIA) en el orden de unos criterios: el primero manda y los demás desempatan, y a igualdad en todo, la más antigua. Los criterios son un catálogo cerrado (`constantes-criterios.js`: `CRITERIOS`, con su texto, que usan también listar-reglas-de-priorizacion, crear-regla y editar-regla; la base lo repite en `platform.known_criteria()`), cada uno con su comparador (`ayudantes-criterios.js`); uno desconocido no cuenta. La usan ver-mesa, coger-siguiente y ver-backlog.
- `reglas.js`: `cargarReglas(platform, jwt)`, las reglas de priorización de la base, con la básica primero (si la base aún no la tiene, la de serie, `REGLA_BASICA`), y `reglaPorId(reglas, id)`, la pedida o, si no existe, la básica. La usan ver-mesa, coger-siguiente, ver-backlog y, la primera, listar-reglas-de-priorizacion.
- `es-mia.js`: `esMia(issue, yo, cogidas)`, si una issue es de alguien: la ha cogido en SIA o es su responsable en Remedy, porque todas las palabras de su nombre, sin tildes y de dos letras o más, están en el asignado (`ayudantes-nombre.js`). La usan ver-mesa, coger-siguiente y `ayudantes-mia.js`.
- `origen.js`: `paraSusOrigenes(issues, grupos)`, solo las de los orígenes (SGA o SISU) que lleva alguien, que son los proyectos de su base con ese nombre, sin importar mayúsculas ni espacios (sin la lista, no se filtra), y `origenParaLaBase(foto, id)`, el origen de una issue de la foto para la base, que solo deja que la lleve quien lo conoce (si ya no está en la foto, sin origen). La primera la usan ver-mesa, coger-siguiente, ver-backlog y ver-issue-del-backlog; la segunda, pasar-a-mi-mesa, traspasar-issue, traspasar-varias y asignar-issue.
- `resoluble.js` y `escalable.js`: `issueResoluble(piezas, quien, id)` e `issueEscalable(piezas, quien, id)`, la issue de la foto si es de quien llama (`ayudantes-mia.js`) y se puede resolver (abierta) o escalar (Asignada, En curso o Resuelta); si no, el error con su estado. La primera la usan las seis de Resolver (abrir-resolver, guardar-borrador-de-resolver, adjuntar-imagen, ver-imagen, quitar-imagen y resolver-issue) y sugerir-categoria; la segunda, las tres de Escalar.
- `borradores.js`: la BBDD local de borradores de Resolver y de Escalar, un SQLite en este ordenador, que guarda también la categoría de cierre confirmada al resolver cada issue (`resolved_categories`). `abrirBorradores(fichero)` la abre, con sus tablas, y pone al día una de antes (el idioma, el paso, las imágenes numeradas, la categoría de cierre, el motivo de NO ANALIZADA y la categoría que propuso SIA con su porqué; el adjunto único de antes pasa a ser la imagen 1); si no se puede abrir, lo dice en el registro y da `null`, y el bridge arranca igual. `escribirEnBorradores(db, escribir)` da lo que escribe o un 503 si no hay BBDD o no se puede guardar, y `intentarEnBorradores(db, hacer)`, lo que hace o, si falla o no hay BBDD, `null`, porque el borrador es una ayuda y leerlo o borrarlo no impide nada. La abre la composición y la usan las de Resolver y Escalar, cada una con sus consultas.
- `categorias.js`: `categoriasPara(issue)`, las categorías de cierre del tipo de la issue (las de petición si es `USER_SERVICE_REQUEST`; si no, las de incidencia), cada una con su nombre de Remedy como id y como texto, y `comprobarCategoria(issue, categoria)`, que rechaza con 400 una que no es de esa lista. Las listas, la de los motivos de NO ANALIZADA (que usan abrir-resolver, guardar-borrador-de-resolver y resolver-issue) y el aviso de una categoría fuera de su lista están en `constantes-categorias.js`: son las categorías operacionales que usa Remedy, escritas como allí; CONSULTA GENERICA va en las dos, y TECAD, reservada a las autodetecciones, en ninguna. La usan abrir-resolver, que da las del ticket a la web, guardar-borrador-de-resolver y resolver-issue, que solo admiten una de ellas, y sugerir-categoria, que le pide a la IA una de ellas.
- `notas-del-metodo.js`: `notasDelMetodo(critica, mas)`, las notas del método por orden (situación inicial; en una crítica, la evaluación de mayor incidente; recurrencia, antecedentes y análisis, y las que se pidan detrás), y `ultimaDeCada(worklog)`, la última nota de trabajo de cada etiqueta, sin ella; la etiqueta, con o sin tilde (`ayudantes-notas.js`, `constantes-notas.js`). La usan abrir-resolver, resolver-issue, abrir-escalar, escalar-issue y sugerir-categoria.
- `notas-del-equipo.js`: `conLasDelEquipo(worklog, filas)`, las notas de trabajo de Remedy con las del equipo en SIA que cuentan para el método (internas o públicas y con etiqueta), cada una como una de Remedy (su hora al minuto en la de este ordenador, quién y su etiqueta delante; `ayudantes-equipo.js`) y por orden de hora, para que de cada etiqueta valga la más reciente. Qué visibilidades cuentan, `VISIBLES` en `constantes-notas.js`. La usan abrir-resolver, resolver-issue, abrir-escalar, escalar-issue y sugerir-categoria.
- `con-texto.js`: `conTexto(valor)`, si es un texto con algo más que espacios. La usan traspasar-issue, traspasar-varias, anotar-issue, anotar-varias, editar-nota, resolver-issue, escalar-issue, crear-regla y editar-regla.
- `es-objeto.js`: `esObjeto(valor)`, si lo que llega es un objeto. La usan resolver-issue, guardar-borrador-de-resolver, adjuntar-imagen, escalar-issue y guardar-borrador-de-escalar.
- `constantes.js`: la forma del id de una issue (`INC` y cifras) y los avisos de lo que no existe o ya no está en la foto, que usan las rutas con id (la forma del id, también traspasar-varias y anotar-varias, para cada issue de su lista); el tope de los textos de Resolver y Escalar (20.000) y sus avisos, que usan sus validaciones; y lo que usa el propio compartido.

En `pruebas/` están sus propias pruebas, con sus mutantes, y lo que comparten las de las features:

- `ayudantes.js`: la carpeta temporal (`carpetaTemporal`), una issue de prueba (`issue`), una foto con unas issues (`fotoCon`) o la foto fija de `foto.json` (`fotoFija`), la base de la instancia falsa, que apunta con qué JWT, a qué función y con qué argumentos se le llama (`plataformaFalsa`), una ruta servida con quien llama ya resuelto, como hace el router (`servirComo`), y una BBDD de borradores temporal (`borradoresEn`).
- `ayudantes-e2e.js`: `abrirConIncidencias(t, { usuario, issues, plataforma, jira, reglas, entorno })`, el bridge de verdad (con `abrirBridge`, del compartido global) con esa foto, ese Jira de prueba y la instancia falsa de las issues (`plataforma-falsa.js`, que se carga con `--import` en el proceso del bridge sobre la del compartido global y responde a cada función de las issues con lo que se le dé, `ayudantes-plataforma.js`) y, si se da, más entorno para el bridge (por ejemplo, un Copilot falso al principio del `PATH`); da además la dirección de la API, el HOME del bridge y a qué funciones de la base ha llamado, con qué argumentos.
- `constantes.js`: quién llama en las pruebas (Ana, con Issues y Backlog y los dos orígenes) y Luis, la base de una issue de prueba, la hora de la foto, lo que responde la instancia falsa y un PNG de verdad en base64 (`PNG`, para adjuntar-imagen, ver-imagen y quitar-imagen).

## Quién puede qué

Cada ruta va con el JWT de quien llama: la base de la instancia decide, por sus funciones, qué puede hacer cada persona y con qué issue (que sea suya para devolverla o traspasarla, que conozca su origen para llevarla, que la nota sea suya para editarla, que solo quien tiene Backlog guarde o borre reglas). El bridge comprueba además, antes de ir a la base, lo que llega (la forma del id, los campos y sus topes) y, en Resolver y Escalar, que la issue sea de quien llama y esté en un estado que lo permita, porque esas dos no pasan aún por la base.
