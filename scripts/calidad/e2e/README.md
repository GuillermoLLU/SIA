# e2e

Ejecuta las pruebas de extremo a extremo (`*.e2e.js`) con `node --test`: las de todo el código (`build/`, `mcp/`, `scripts/`, `server/` y `web/src/`) o solo las de las carpetas indicadas.

## Cómo se invoca

```bash
npm run test:e2e                                  # todas
npm run test:e2e -- web/src/lock server/lock      # solo las de esas carpetas
```

Sale con el código de `node --test`: 0 si pasan y 1 si alguna falla. Si una carpeta no vale, dice cuál y sale con 2 sin ejecutar nada.

## De qué depende

Del compartido de `calidad`: `validarCarpetas`, `globs` y `ejecutarOrden`.
