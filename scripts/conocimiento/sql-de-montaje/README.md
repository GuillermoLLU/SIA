# sql-de-montaje

Imprime el SQL que monta la base de conocimiento de una instancia: `supabase-schema.sql` con la clave de dueño puesta y, antes del aviso final de recarga, las skills comunes de `skills/common/`, para que una base recién montada arranque con ellas. El SQL se puede volver a ejecutar: cada ejecución deja las skills comunes como están en `skills/common/` y no toca las demás.

## Cómo se invoca

```bash
node scripts/conocimiento/sql-de-montaje/sql-de-montaje.js <clave-de-dueño>
```

Imprime el SQL y sale con 0. La clave lleva de 1 a 1000 letras, números o símbolos, sin espacios, tildes, comas, comillas simples ni `$`; si falta o no vale, o si una skill común lleva la etiqueta con la que se incrusta (`$sia_sql$`), no imprime nada, lo dice y sale con 1. Una carpeta de `skills/common/` sin `SKILL.md` no se incluye. La usan quien monta una base (ver [docs/instancia.md](../../../docs/instancia.md)) y las pruebas de la base (`scripts/rls-tests/run.sh`).

## De qué depende

- `supabase-schema.sql` y las carpetas de `skills/common/`.
- Compartido global del bridge: la ficha de una skill (`server/shared/ficha-de-skill.js`, `fichaDe`).

La lectura de las skills (`ayudantes-ficheros.js`) es igual que la de [subir-skills-comunes](../subir-skills-comunes/): solo la usan las dos, así que cada una lleva la suya.
