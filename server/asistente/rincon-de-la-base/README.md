# rincon-de-la-base (bridge)

La carpeta del workspace de una base: `bases/<id>`, donde están sus skills y las carpetas de sus chats. Sin base, el propio workspace.

## Cómo se invoca

`crearRinconDeLaBase({ workspace, bases })` → `(base)`, desde `server/index.js`, con el workspace y su carpeta de bases. La usan [carpeta-del-chat](../carpeta-del-chat/) y, con `skills` detrás, quien baja, lista y borra skills en este equipo, por la composición.

## De qué depende

De nada más.
