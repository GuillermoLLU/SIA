# catalogo-de-skills (bridge)

Las skills de una carpeta que enseña la paleta: el id, la etiqueta, la descripción y la categoría de cada carpeta con un `SKILL.md` encendido. Se lee cada vez, así que una bajada se ve sin reiniciar. Si la carpeta no está o algo no se puede leer, ninguna.

## Cómo se invoca

`catalogoDeSkills(carpeta)`, desde `server/index.js`, con la carpeta de las skills de la base en uso (o la vacía, sin base). Lo usan [refrescar-skills](../refrescar-skills/) y [saludar](../../asistente/saludar/), por la composición.

## De qué depende

- La copia de las skills en disco, que deja [sincronizar-skills](../sincronizar-skills/).
- Compartido global: `shared/ficha-de-skill.js` (`fichaDe`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`carpetaTemporal`) y `compartido/pruebas/constantes.js` (la base con skills de los e2e y quien lo usa en ellos).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).
