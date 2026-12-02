# conocimiento (herramientas)

Las órdenes con las que se monta y se mantiene una base de conocimiento desde la línea de órdenes. No van en la app: las ejecuta quien administra el proyecto de Supabase.

| Feature | Orden | Qué hace |
|---|---|---|
| [sql-de-montaje](sql-de-montaje/) | `node scripts/conocimiento/sql-de-montaje/sql-de-montaje.js <clave-de-dueño>` | Imprime el SQL que monta la base, con la clave de dueño y las skills comunes |
| [subir-skills-comunes](subir-skills-comunes/) | `node scripts/conocimiento/subir-skills-comunes/subir-skills-comunes.js [skill…]` | Sube a una base montada las skills comunes de `skills/common/` |
| [copiar-conocimiento](copiar-conocimiento/) | `node scripts/conocimiento/copiar-conocimiento/copiar-conocimiento.js [--with-access] [--only=…]` | Copia a una base recién montada el conocimiento de otra |

No tiene compartido: las features no comparten código entre las tres. Lo que usan dos (leer las skills de `skills/common/`, sql-de-montaje y subir-skills-comunes; validar los datos de una base, subir-skills-comunes y copiar-conocimiento) lo lleva cada una.

## Quién puede qué

sql-de-montaje no se conecta a ninguna base. Las otras dos reciben por entorno la clave secret del proyecto, que se salta las políticas de acceso: solo la tiene quien lo administra en Supabase. No la guardan ni la escriben en su salida.

## Datos

No es dueño de datos. Lee `supabase-schema.sql` y `skills/common/`; subir-skills-comunes escribe en la base destino las skills comunes (`skills` y `skill_files`) y copiar-conocimiento, los proyectos con su conocimiento y, si se pide, su acceso (`projects`, `contexts`, `context_entries`, `context_chunks`, `access_groups` y `access_grants`), que lee de la base de origen. Las tablas son del dominio conocimiento: las declara el bridge ([server/conocimiento](../../server/conocimiento/)), salvo `context_chunks`, que escribe y borra el servidor MCP (`mcp/`, aún sin migrar).
