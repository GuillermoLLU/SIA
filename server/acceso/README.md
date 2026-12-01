# acceso (bridge)

La mitad del bridge del dominio acceso: el estado del candado de la pantalla y su API. La mitad de la web está en [web/src/acceso](../../web/src/acceso/).

| Feature | Ruta |
|---|---|
| [bloquear](bloquear/) | `POST /api/lock/on` |
| [cambiar-pin](cambiar-pin/) | `PUT /api/lock/key` |
| [desbloquear](desbloquear/) | `POST /api/lock/off` |

`server/index.js` reparte `/api/lock` por su acción a la ruta de cada feature y `GET /api/lock` a la consulta del estado.

## Compartido

- `candado.js`: `crearCandado(config)`. Sabe si el candado está echado (en memoria y guardado, para que recargar la ventana o reabrir la app no lo salte) y si hay PIN; prueba un PIN con el freno; pone uno nuevo si son 4 cifras y dice si lo ha puesto; y echa o quita el candado.
- `pin.js`: un PIN son 4 cifras de 0 a 9. Se guarda su derivada con scrypt (32 bytes) y una sal aleatoria de 16 bytes, nunca en claro, y se compara en tiempo constante. Lo que no es un PIN falla sin contar para el freno.
- `freno.js`: cinco fallos seguidos imponen 30 s de espera, en la que ni el PIN correcto entra.
- `estado.js`: `rutaEstado(candado)`, `GET /api/lock` → `{ hasKey, locked, len }`; con otro método, 404.

## Quién puede qué

Toda la API solo atiende a esta máquina (`server/router.js`).

- `GET /api/lock` y `POST /api/lock/off` no piden sesión: la puerta sale antes de iniciar sesión y el PIN es la prueba.
- `POST /api/lock/on` y `PUT /api/lock/key` piden sesión (`X-SIA-Auth`), que comprueba `quienLlama`, enlazado en la composición. Si no se puede comprobar, se deniega.
- Con el candado echado, el router responde 423 a todo salvo el ping, el inicio de sesión y el propio candado, y los chats no aceptan sockets nuevos.

## Datos

Es dueño de `lock` en la configuración personal (`~/.sia/config.json`): `{ salt, hash, len, locked }`. El fichero es de la configuración personal; el candado lo lee y escribe por el store que le pasa la composición y no toca el resto.
