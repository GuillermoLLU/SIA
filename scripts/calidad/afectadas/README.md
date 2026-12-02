# afectadas

Lista las carpetas de feature que toca un cambio respecto a una rama o un commit base, para lanzar solo sus pruebas. Compara `base...HEAD` con git y, de cada fichero cambiado, se queda con la carpeta de su feature cuando está dentro de un dominio ya migrado (`<raíz>/<dominio>/<feature>/`, con README en el dominio) y sigue existiendo. Las raíces son `mcp`, `scripts`, `server` y `web/src`; el compartido de un dominio cuenta como una carpeta más. Lo que aún no se ha migrado no sale: sus pruebas corren con `npm test`.

## Cómo se invoca

```bash
node scripts/calidad/afectadas/afectadas.js develop
npm run test:mutation -- $(node scripts/calidad/afectadas/afectadas.js develop)
```

Escribe las carpetas en una línea, separadas por espacios y en orden; si no toca ninguna, una línea vacía. Sale con 0. La base tiene que empezar por letra, número o `_` y llevar solo eso y `.`, `/`, `~`, `^` o `-`, hasta 200 caracteres; si no, o si git no puede comparar, lo dice y sale con 2. Lo usa el CI (`.github/workflows/test.yml`) para la cobertura, la mutación y los e2e de lo tocado.

## De qué depende

- De git.
- Del compartido de `calidad`: `CARACTERES`, para no listar carpetas que las órdenes no admiten.
