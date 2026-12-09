# instancia (herramientas)

Lo que monta y comprueba la base de la instancia: el proyecto de Supabase con el equipo, sus roles y vistas, la base de conocimiento asignada y las issues del servicio. No va en la app: lo usa quien administra el proyecto de Supabase, desde su SQL Editor.

| Feature | Qué hace |
|---|---|
| [montar-instancia](montar-instancia/) | Comprueba una base de la instancia ya montada con `supabase-platform.sql` y prueba ese SQL en un Postgres en Docker |

No tiene compartido: tiene una sola feature.

## Datos

No es dueño de datos y no cambia nada: `verify.sql` mira la estructura de la base en la que se ejecuta y, de sus filas, solo lee las personas del equipo (`platform.users` y `auth.users`), que son del dominio acceso. El esquema de la instancia (`platform`) lo crea `supabase-platform.sql`, en la raíz del repositorio; el bridge lo usa por sus funciones (`server/shared/platform-client.js`).
