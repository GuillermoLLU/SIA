# paleta-de-skills (web)

La paleta de skills: se abre y se cierra con ⌘K o Ctrl+K desde cualquier sitio, o con el botón del Chat, y aplica una al chat activo. Enseña las skills de la base en uso con su nombre, su categoría y su descripción, y las filtra por esos textos o por su id, sin acentos ni mayúsculas. Las flechas o el ratón eligen una; Enter o un clic mandan al chat su orden («Ejecuta la skill <id>: lee skills/<id>/SKILL.md…») y la cierran. Si la orden no llega al chat, sigue abierta y dice por qué. Escape en sus campos o pulsar fuera la cierran; pulsar dentro y soltar fuera, no, ni pulsar fuera en el medio segundo siguiente a abrirla (el segundo clic de un doble clic en el botón).

En lugar de la lista dice que no hay ningún chat que admita órdenes (tampoco mientras arranca desde la portada o si ha terminado), que la base no tiene skills o que la búsqueda no da resultados.

«¿No sabes cuál?» manda al chat la orden de lanzar skill-finder con lo que se describa, tal como se escriba menos los espacios de alrededor. Sin chat, vacío o de más de 2000 caracteres se rechaza con su motivo y deja lo escrito.

Cada vez que se abre empieza de cero, con la primera elegida.

## Cómo se invoca

`montarPaletaDeSkills({ casa, hayChat, mandar })`, desde `web/src/main.js`. Pinta su marcado, cerrado, al final de `casa`, que es `.app` de `index.html`. `hayChat()` dice si el chat activo admite órdenes y `mandar(texto)` le manda un mensaje y devuelve si ha llegado: los da el Chat. Devuelve `{ alternar, ponerSkills }`: `alternar` la abre o la cierra, desde el botón del Chat; `ponerSkills(skills)` le da las de la base, al conectarse los chats y al actualizar el Laboratorio.

## De qué depende

- Compartido global: `ui/html.js` (`esc` y `fold`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) en las unitarias y, en el e2e, el arnés de e2e de pantalla con el Copilot falso (`ui/pruebas/ayudantes-e2e-copilot.js`, `abrirConCopilot`, sobre `ayudantes-e2e.js` con `supabase-falso.js` y sus constantes), para que la portada del Chat salga con una cuenta conectada sin tocar la real.

El e2e se queda en la portada del Chat: que una orden llegue a un chat en marcha lo prueba el e2e de [chat](../../asistente/chat/), con un Copilot falso.

## Estilos

`paleta-de-skills.css`, que carga `paleta-de-skills.js`.
