# subir-skills-comunes

Sube a una base de conocimiento ya montada las skills comunes de `skills/common/`: todas, o las que se le pidan. Cada una se da de alta o se cambia y sus ficheros se ponen de cero, para que quede como su carpeta.

## Cómo se invoca

```bash
SIA_SUPABASE_URL=… SIA_SUPABASE_KEY=… node scripts/conocimiento/subir-skills-comunes/subir-skills-comunes.js [skill…]
```

La base destino va por entorno y no se guarda: su dirección `https://` sin ruta y su clave secret (de 1 a 1000 letras, números o símbolos). Escribe una línea por skill subida y sale con 0.

| Qué pasa | Qué hace |
|---|---|
| Falta un dato de la base o no vale, o se pide una skill que no está en `skills/common/` | Lo dice, no sube ninguna y sale con 1 |
| Una carpeta no tiene `SKILL.md` | Lo dice, sigue con las demás y sale con 1 |
| La base rechaza una | Dice su motivo, sigue con las demás y sale con 1 |

## De qué depende

- La base de conocimiento (tablas `skills` y `skill_files`), con `@supabase/supabase-js`.
- Las carpetas de `skills/common/`.
- Compartido global del bridge: la ficha de una skill (`server/shared/ficha-de-skill.js`, `fichaDe`) y, solo en el e2e, el PostgREST falso (`server/shared/pruebas/postgrest-falso.js`), que responde dentro del proceso de la orden en lugar de la base.

La lectura de las skills (`ayudantes-ficheros.js`) es igual que la de [sql-de-montaje](../sql-de-montaje/) y los datos de la base (`conexion.js`) se validan como en [copiar-conocimiento](../copiar-conocimiento/): solo los usan dos, así que cada una lleva los suyos.
