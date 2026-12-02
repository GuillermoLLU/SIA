# conocimiento (web)

La mitad web del dominio conocimiento: lo que se ve y se hace en la web sobre la base de conocimiento de la instancia. Se migra feature a feature desde las carpetas sueltas de `web/src/`; la otra mitad, en el bridge, está en [server/conocimiento](../../../server/conocimiento/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [administrar-proyectos](administrar-proyectos/) | Lista los proyectos de la base con sus entradas, los crea y los borra | Configuración → Administración |
| [laboratorio](laboratorio/) | El catálogo de las skills y su editor: crear, guardar como borrador, publicar y eliminar | Configuración → Skills |
| [paleta-de-skills](paleta-de-skills/) | Busca entre las skills de la base y aplica una al chat | ⌘K o Ctrl+K |
| [gestionar-enlaces](gestionar-enlaces/) | Lista los enlaces rápidos de los proyectos que se ven, abre cada uno y sus notas, y con permiso los añade, edita y borra | Configuración → Enlaces |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, los diálogos, los avisos y Configuración). A la de enlaces le dice cuándo se ve y si se puede editar según los permisos. A la paleta le pasa dónde pintarse, si el chat activo admite órdenes y cómo mandarle un mensaje, que da el Chat, y las skills que llegan al conectarse los chats o al actualizar el Laboratorio. Al Laboratorio le pasa además lo que abre la clave de poder, cómo poner al día la paleta y cómo enseñar el editor y volver al catálogo, y le dice cuándo se entra en Skills y qué ha dado cada revisión de los permisos.

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

En el navegador solo guarda la última copia del catálogo de skills (`sia-lab-cache`), sin ningún token. Las skills, los proyectos y sus enlaces son de la base de conocimiento en uso, y los borradores de skills, de este equipo; todo lo lee, crea, cambia y borra el bridge ([server/conocimiento](../../../server/conocimiento/)). La imagen de un enlace viaja como data URI, ya encogida en el navegador.
