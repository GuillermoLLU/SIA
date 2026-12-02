# saludar (bridge)

Lo primero que recibe quien se conecta (`hello`): si Copilot está en el equipo, las skills de la paleta, los chats abiertos y los proyectos que ve. Antes pone al día las skills, sin esperarlas.

## Cómo se invoca

`crearSaludar({ base, ponerAlDiaSkills, proyectosVisibles, instalado, skillsDe, abiertos })` → `async (conexion)`, desde `server/index.js`, con la base en uso, [poner-al-dia-skills](../../conocimiento/poner-al-dia-skills/), [proyectos-visibles](../../conocimiento/proyectos-visibles/), si Copilot está ([encontrar-copilot](../encontrar-copilot/)), [catalogo-de-skills](../../conocimiento/catalogo-de-skills/) y los chats abiertos. La usa [atender-conexion](../atender-conexion/), por la composición.

## De qué depende

- Lo que le da la composición.
- Compartido de asistente: `compartido/mandar.js` (`mandar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).
