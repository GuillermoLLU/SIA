# sincronizar-skills (bridge)

Baja a este equipo las skills encendidas de una base: las comunes y las de los proyectos de quien la usa. La copia es lo que ve la paleta y lo que usan los chats; las ediciones locales se pisan, porque lo publicado en la base es la verdad. Rehace la carpeta entera con los ficheros de cada skill, con el nombre vigente del servidor de conocimiento en su texto.

De lo que llega de la base solo valen las skills con un id con su forma y los ficheros con una ruta relativa que no salga de su skill; las rutas se guardan con barras de Unix.

| Qué pasa | Qué hace |
|---|---|
| Se bajan | Cambia la copia, lo deja en el registro y apunta cuándo |
| La base no tiene el esquema al día, o ninguna skill encendida | Lo avisa en el registro, conserva la copia y apunta cuándo |
| La base no responde o no deja leer | Lo deja en el registro y conserva la copia, sin apuntar cuándo: se volverá a intentar |
| Falla el disco al escribir | Lo deja en el registro; la copia queda a medias hasta la siguiente |
| Sin base | Nada |

## Cómo se invoca

`crearSincronizarSkills({ clientePara, necesitaEsquema, leerTodo, renombrar, carpetaDe, ultimas })` → `(base)`, desde `server/index.js`, que le da el cliente de una base y si necesita el esquema, la lectura por tandas, el cambio de nombre del servidor, la carpeta de las skills de cada base y el mapa de cuándo se bajaron las de cada una (`ultimas`), que también lee [poner-al-dia-skills](../poner-al-dia-skills/). La provocan el cambio de la base en uso, [publicar-skill](../publicar-skill/), [refrescar-skills](../refrescar-skills/), [borrar-skill](../borrar-skill/), [borrar-proyecto](../borrar-proyecto/) y poner-al-dia-skills, por la composición.

## De qué depende

- La base de conocimiento (tablas `skills` y `skill_files`), por el cliente que le da la composición.
- La copia de las skills en disco, en la carpeta que le da la composición.
- Compartido de conocimiento: la forma del id de una skill (`compartido/constantes.js`) y el resultado de una consulta a la base (`compartido/resultado.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseDeTablasFalsa`, `carpetaTemporal` y `esperarA`) y `compartido/pruebas/constantes.js` (la base con skills de los e2e y quien lo usa en ellos).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).
