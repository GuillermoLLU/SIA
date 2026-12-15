# SIA

La plataforma de soporte con IA del equipo. Una aplicación local donde cada
persona abre chats con Copilot **ya conectados al conocimiento del equipo**,
trabaja las **issues** del servicio desde su mesa y sigue las **métricas** del
equipo. Una instancia por cliente.

| Quiero… | Dónde |
|---|---|
| Arrancarla y entrar | [Empezar](#empezar) |
| Saber cómo trabajamos (ramas, PR, pruebas) | [Cómo trabajamos](#cómo-trabajamos) · [docs/normas.md](docs/normas.md) |
| Entender cómo está montada | [Cómo está montada](#cómo-está-montada) · [docs/arquitectura.md](docs/arquitectura.md) |
| Montar o administrar una instancia | [docs/instancia.md](docs/instancia.md) |
| Preguntarle a una IA por el detalle | El RAG desde cualquier chat de SIA · [AGENTS.md](AGENTS.md) |

## Empezar

1. **Node 22.19+** (trae el SQLite de las Métricas y los certificados del sistema, para la VPN) y el CLI de
   Copilot (`npm i -g @github/copilot`). La sesión de Copilot se inicia desde SIA
   (Configuración → Proveedores IA). Para la app instalada, el instalador de
   Windows lo instala si falta, con WinGet y sin administrador.
2. Una **cuenta de la instancia** (te la da un administrador en Configuración → Equipo).
3. Arrancar:

   ```bash
   node dev.mjs
   ```

   Instala lo que falte y levanta el bridge y la web. Abre
   <http://localhost:5220> e inicia sesión.

### Detrás de la VPN

La VPN firma la conexión con la base de la instancia con un certificado
corporativo. El bridge confía también en los certificados del sistema (Windows o
macOS) al arrancar, así que `node dev.mjs` y la app instalada funcionan igual
dentro y fuera de la VPN. Requiere Node 22.19 o superior.

SIA no trae ni gestiona esos certificados: cada persona los instala con la guía
oficial del cliente. Se configuran en `sia-instance.json`, en `certificates`:
`helpUrl` es la guía y `required` los nombres (CN) que deben estar en el
sistema. `vpn.probeHost` es un nombre interno del cliente que solo resuelve a
una dirección privada dentro de su red. SIA comprueba las dos cosas en dos
sitios:

- en el instalador (SIA Setup, `setup/`), en el paso «Comprobaciones», los
  certificados: sin ellos no deja seguir (si no se pueden comprobar, avisa y
  deja seguir con confirmación). En la primera instalación comprueba también
  Copilot CLI y que tenga una sesión iniciada;
- en la app, al pulsar la S: si falta algo, en lugar del formulario sale un
  aviso corto (qué falta y la guía) con «Reintentar», que vuelve a
  comprobar de verdad, relee los certificados del sistema y deja pasar al
  formulario sin reiniciar SIA.

En desarrollo, con el aviso aparece «Modo Dev» en la esquina superior
derecha: pasa al formulario aunque falte algo, para seguir trabajando, y se
queda como «Modo Dev activo»; en la app instalada no existe. Para ver el
aviso, desconecta la VPN o quita los certificados del sistema.

Métricas trae las incidencias de Remedy de Snowflake: pon tu usuario en
Configuración → Conexiones → Snowflake. La primera vez se abre el navegador
para entrar con la cuenta de Inditex (SSO); necesita la VPN.

Cada persona ve las vistas que le dé su rol: el Chat siempre y, además,
Issues, Backlog, Métricas (con Equipo soporte como pestaña), Enlaces, Laboratorio y
Personas. Quien
tiene Administración la encuentra en Configuración.

## Cómo trabajamos

Lo esencial; el detalle, con el porqué de cada norma, en
[docs/normas.md](docs/normas.md).

- **Ramas (Gitflow)**: `main` es producción y `develop` la rama de
  integración (la rama por defecto). Cada cambio sale de `develop` en una rama
  `feature/<nombre>` y vuelve por **pull request a `develop`**. Nunca un commit
  directo ni un `push --force` a `main` o `develop`.
- **Pull requests**: pequeñas y de una sola cosa. Entran con el **CI en
  verde** y la **revisión de otra persona**; se mezclan con *merge commit* y se
  borra la rama.
- **Código**: VSA + dominio. Cada feature en su carpeta, dentro de su dominio,
  con sus pruebas en `pruebas/` ([Cómo se organiza el código](#cómo-se-organiza-el-código));
  lo que aún no se ha migrado lleva su `*.test.js` al lado. KISS y SOLID. **Sin
  basura**: lo que deja de usarse se borra.
- **Antes de subir**: `npm test` en verde y `cd web && npx vite build` sin
  errores; un cambio de UI, visto en el navegador.
- **Conocimiento**: el RAG («SIA», en cualquier chat) es la referencia de cómo
  está montado todo. Cuando un cambio deja algo desfasado, se reescribe ahí.

GitHub no impone estas normas (repositorio privado en cuenta personal): las
cumple el equipo.

```bash
git checkout develop && git pull
git checkout -b feature/mi-cambio
# … commits pequeños, en español, con el porqué …
npm test && (cd web && npx vite build)
git push -u origin feature/mi-cambio
gh pr create --base develop
```

## Cómo está montada

- **`web/`** — la interfaz (Vite). `src/main.js` solo arranca; cada vista vive
  en su carpeta de `src/`. El chat es una conversación limpia (`src/asistente/conversacion/`).
- **`server/`** — el bridge local: la API HTTP, los chats por WebSocket (una
  sesión de Copilot por chat, hablando con su CLI por el protocolo de su SDK) y
  la conexión con las bases. `index.js` solo monta las piezas y `router.js` las
  encamina.
- **`mcp/`** — el servidor MCP `knowledge`: el RAG que usan los chats.
- **Dos proyectos Supabase por instancia**: la **base de la instancia**
  (personas, roles, qué ve cada una; `sia-instance.json`) y la **base de
  conocimiento** (RAG, skills, proyectos). Quién ve qué lo decide la base con
  Row Level Security, no la aplicación.

Todo esto, carpeta a carpeta y con cómo se comunican, en
[docs/arquitectura.md](docs/arquitectura.md).

## Cómo se organiza el código

El código se pasa a VSA + dominio feature a feature (épica #192). Dónde vive cada concepto:

| Concepto | Dónde |
|---|---|
| Feature | `<raíz>/<dominio>/<feature>/`, con sus pruebas en `pruebas/` |
| Compartido de un dominio | `<raíz>/<dominio>/compartido/` |
| Compartido global | `web/src/ui/` y `server/shared/`; sus ayudantes de prueba, en su `pruebas/` |
| Composición | `web/src/main.js`, `server/index.js`, `server/router.js` y `mcp/index.js`; los ayudantes de `server/index.js`, en `server/ayudantes-composicion.js`, con sus pruebas en `server/pruebas/` |

Las raíces son `web/src/`, `server/` y `mcp/` para el producto, donde las dos mitades de una feature llevan el mismo dominio y el mismo nombre, y `scripts/` para las herramientas del proyecto.

| Dominio | Qué cubre |
|---|---|
| [`scripts/calidad/`](scripts/calidad/) | Las órdenes de prueba: unitarias, e2e, cobertura y mutación; `afectadas`, que lista las features que toca un cambio, y `revision`, que arranca SIA por un solo puerto para revisarlo en vivo |
| [`scripts/instancia/`](scripts/instancia/) | Lo que comprueba la base de la instancia montada con `supabase-platform.sql` y las pruebas de ese SQL |
| [`scripts/conocimiento/`](scripts/conocimiento/) | Las órdenes que montan y mantienen una base de conocimiento: el SQL de montaje, subir las skills comunes y copiar el conocimiento de otra base |
| [`web/src/acceso/`](web/src/acceso/) y [`server/acceso/`](server/acceso/) | Quién entra y quién ve la pantalla: iniciar sesión, elegir la contraseña, cerrar sesión, la sesión y la vista que exige cada ruta del bridge, las personas del equipo (listarlas, darlas de alta, editarlas y borrarlas), los roles (listarlos, crearlos, editarlos y borrarlos) y el candado (bloquear, cambiar el PIN, desbloquear y el 423 de la API mientras está echado) |
| [`web/src/conocimiento/`](web/src/conocimiento/) y [`server/conocimiento/`](server/conocimiento/) | La base de conocimiento de la instancia, qué proyectos ve cada persona y su clave de poder (en el bridge: abrir la base, su estado, sus permisos y los proyectos que se ven, ver la de la instancia, asignar y fijar proyectos, poner al día, quitar y revisar las claves, cargar la base asignada a quien inicia sesión, la Administración de proyectos, los enlaces rápidos, las skills publicadas, su copia en este equipo y el catálogo de la paleta, y los borradores del Laboratorio; en la web: la Administración de proyectos, los enlaces rápidos, el Laboratorio y la paleta de skills) |
| [`web/src/asistente/`](web/src/asistente/) y [`server/asistente/`](server/asistente/) | Los chats con Copilot y lo que necesitan: los adjuntos (en el bridge, subir y ver; en la web, elegirlos, pegarlos o arrastrarlos), la cuenta de Copilot, en la web el Chat, con su portada, sus chats y su lista, el chat de una issue, la conexión con el bridge y la conversación de un chat (su hilo, lo que hace en directo, la caja de escribir y cómo se esconde, contestar a lo que pregunta, el aviso de «sin sesión», elegir modelo y buscar en ella) y, en el bridge, cómo se lanza Copilot en un chat (dónde está su CLI, qué se ejecuta, su servidor MCP y la clave de GitHub de los repos aparte de su cuenta), la carpeta en la que corre, en el rincón de su base, su conversación (arrancarlo, contar lo que dice, seguir su turno, preguntar, decir, parar, contestar y cambiar de modelo) y el socket con la lista de todos (entrar, abrirlos, reengancharse y cerrarlos) |
| [`web/src/incidencias/`](web/src/incidencias/) y [`server/incidencias/`](server/incidencias/) | Las issues del servicio (en el bridge: la foto de las issues, la mesa de cada persona y los escalados del equipo con su Jira, coger, devolver, pasar a su mesa y traspasar issues, sus notas, la recurrencia (la familia padre-hijas, vincular a un grupo, crear uno y sus notas), Resolver y Escalar con sus borradores, el Backlog y las reglas de priorización; en la web: Configuración → Priorización, las reglas; el panel de la mesa con sus cifras, En curso, Resueltas recientes, Hoy, el histórico semanal y la marca de traspasada; abrir una issue y su pantalla de trabajo con las ventanas de sus acciones; el Backlog, el panel de una de sus issues y asignarla; Resolver, con la categoría de cierre, Escalar, Dividir, la Llamada al centro, Contactar con el centro, Reclamar respuesta, Traspasar, Reasignar, la Llamada de un centro con Reclamar en las escaladas, Cambiar la criticidad y Seguimiento: la conversación, la barra de escribir una nota y editar la propia, Devolver a la cola, Coger la siguiente, Traspasar varias a la vez, Cargar la foto, Mirar los Jira, Seguir los escalados, y los Datos, el Detalle, las Relacionadas con la familia padre-hijas en un grafo, el asistente para buscar la recurrencia y quitar una relación, y las acciones de la issue) |
| [`web/src/metricas/`](web/src/metricas/) y [`server/metricas/`](server/metricas/) | Las Métricas del servicio y del equipo de soporte, calculadas en este ordenador desde Remedy (en el bridge: verlas, comprobar Snowflake, el avance de la carga, actualizar desde Snowflake con los tickets de Jira, cargar un CSV, cancelar la carga, borrar el histórico y construir el SQL; en la web, diecinueve features: las ventanas de Construir SQL, Cargar CSV, Eliminar histórico, Actualizar, la primera carga y Exportar PDF, doce pestañas (Módulos y focos, Pendiente de cliente, Análisis tiempos, Uso de la IA, Resolución, SLAs, Resumen, Backlog, Entrantes, Escalados, Turnos y Rendimiento equipos) y el periodo frente a otro, con su compartido; lo que queda sin migrar es `web/src/metrics/`, como se dice más abajo, que cuenta como parte del dominio e importa del compartido el núcleo que ya ha subido) |
| [`web/src/navegacion/`](web/src/navegacion/) | El armazón de la web: encontrar el bridge, el arranque, la barra de arriba con arrastrar la inicial para bloquear, el dock, qué vista se ve y volver desde el Chat, y lo que abre la base con la clave de quien ha entrado |
| [`web/src/configuracion/`](web/src/configuracion/) y [`server/configuracion/`](server/configuracion/) | La ventana de Configuración con sus cajas, su cabecera y la versión, y las conexiones personales: Jira, el usuario de Snowflake y las claves de GitHub (en el bridge: verlas con la versión de SIA y guardarlas) |
| [`server/actualizaciones/`](server/actualizaciones/) | Si hay una versión de SIA más nueva que la que corre, según la última publicada en la base de conocimiento en uso |
| [`web/src/apariencia/`](web/src/apariencia/) | Los dos temas, claro y oscuro: cambiar de tema, pintar el tema guardado en las pantallas de arranque y los colores del claro para imprimir |
| [`mcp/conocimiento/`](mcp/conocimiento/) | Las herramientas del servidor MCP `knowledge` con las que los chats buscan, guardan, listan y borran en la base de conocimiento |

En `web/src/` solo queda fuera de los dominios `web/src/metrics/`, la parte de Métricas aún sin migrar: la vista de Métricas con las herramientas comunes de sus pestañas, el modelo y el núcleo de cálculo, la pestaña Calidad y Equipo soporte. Cuenta como parte del dominio metricas e importa de `web/src/metricas/compartido/` el núcleo de Métricas que ya ha subido, para que exista una sola vez; para la regla de los tres consumidores, vale por uno. En `server/`, fuera de los dominios solo están la composición y `shared/`, el compartido global. En `scripts/`, los guiones del empaquetado y de las versiones siguen sueltos: son de la instalación. Lo que queda por migrar y lo que hay que decidir antes de hacerlo está en el RAG, en «Arquitectura de SIA: lo que falta por pasar a VSA + dominio».

## Comandos

| Comando | Qué hace |
|---|---|
| `node dev.mjs` | Arranca bridge y web en desarrollo |
| `npm test [-- carpeta…]` | Las unitarias (`*.test.js`): todas, en segundos, o solo las de esas carpetas |
| `npm run test:e2e [-- carpeta…]` | Las de extremo a extremo (`*.e2e.js`): todas o solo las de esas carpetas. Las de pantalla usan el Google Chrome del equipo, sin ventana |
| `npm run test:coverage -- carpeta…` | La cobertura de esas carpetas; falla por debajo del 100 % de líneas, ramas o funciones |
| `npm run test:mutation -- carpeta…` | Los mutantes de la lógica pura de esas carpetas (`pruebas/mutantes.js`); falla si sobrevive alguno |
| `npm run revision -- <puerto>` | Arranca SIA con el código del árbol por un solo puerto, con una base falsa y dos cuentas (una con la contraseña por elegir), para revisarlo en vivo en el navegador |
| `cd web && npx vite build` | Compila la web |
| `npm run test:platform` / `test:rls` | Pruebas de la base en Docker (cuando se toca SQL) |
| `npm run dist:setup` / `dist:setup:mac` | El instalador que se entrega, SIA Setup (Windows / macOS): `dist-app/SIA Instalador <versión>.exe` o `.dmg`. Necesita Rust y, una vez, `npm install` en `setup/` |
| `npm run dist` / `dist:win` | Solo empaquetar la app (macOS / Windows); `dist:win` genera también `Desinstalar SIA.exe` |

La app va empaquetada en `app.asar`, de solo lectura; las piezas nativas (motor
de embeddings, imágenes y Snowflake) quedan fuera, en `app.asar.unpacked`. `build.files`
en `package.json` deja fuera de las dependencias los mapas de código, TypeScript,
las versiones de navegador del motor de embeddings y de Azure y los binarios de otras
plataformas. Si una dependencia nueva falla solo en la app instalada, mira primero
esa lista. Lo que SIA escriba tiene que ir fuera de la app: el modelo de embeddings
se guarda en `~/.sia/models`.
