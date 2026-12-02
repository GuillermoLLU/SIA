# copiar-conocimiento

Copia el conocimiento de una base de SIA a otra recién montada: sus proyectos, contextos, entradas y trozos con sus vectores (el modelo es el mismo y no se vuelven a calcular) y, si se pide, los grupos de acceso y sus permisos, con los mismos tokens. Los ids los da el destino; los de los padres se traducen.

## Cómo se invoca

```bash
SRC_SUPABASE_URL=… SRC_SUPABASE_KEY=… SIA_SUPABASE_URL=… SIA_SUPABASE_KEY=… \
  node scripts/conocimiento/copiar-conocimiento/copiar-conocimiento.js [--with-access] [--only=proyecto,proyecto]
```

El origen (`SRC_…`) y el destino (`SIA_…`) van por entorno y no se guardan: la dirección `https://` sin ruta de cada proyecto y su clave secret (de 1 a 1000 letras, números o símbolos), que se salta las políticas de acceso. `--only` copia solo los proyectos con esos nombres y `--with-access`, además, todos los grupos del origen y los permisos de los proyectos copiados. Escribe cuánto lleva copiado de cada cosa y sale con 0.

| Qué pasa | Qué hace |
|---|---|
| Falta un dato de las bases o no vale, o las dos son la misma | Lo dice y sale con 1, sin copiar nada |
| Un argumento no se entiende o `--only` lleva un nombre vacío | Lo dice y sale con 1, sin copiar nada |
| El destino ya tiene proyectos, o no responde | Lo dice y sale con 1, sin copiar nada |
| El origen no tiene proyectos, o no tiene uno de los pedidos | Lo dice y sale con 1, sin copiar nada |
| Falla una lectura o un alta a mitad | Dice la tabla y el motivo y sale con 1; lo ya copiado se queda en el destino, que hay que vaciar para repetir |

## De qué depende

- Las dos bases de conocimiento (tablas `projects`, `contexts`, `context_entries` y `context_chunks`, y con `--with-access` `access_groups` y `access_grants`), con `@supabase/supabase-js`.
- Compartido global del bridge, solo en el e2e: el PostgREST falso (`server/shared/pruebas/postgrest-falso.js`), que responde dentro del proceso de la orden en lugar de las dos bases.

Los datos de cada base (`ayudantes-conexiones.js`) se validan como en [subir-skills-comunes](../subir-skills-comunes/): solo los usan las dos, así que cada una lleva los suyos. La lectura por tandas (`ayudantes-tablas.js`) es como la de [leer-por-tandas](../../../server/conocimiento/leer-por-tandas/), con un error que dice la tabla.
