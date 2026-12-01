# Ayudantes de prueba del bridge (compartido global)

Lo que comparten las pruebas del bridge de los dominios acceso y conocimiento. Solo lo usan las pruebas; el producto no importa nada de aquí.

- `ayudantes.js`: `servir(t, ruta)` sirve una ruta en un puerto libre y la cierra al acabar la prueba; `pedir(url, metodo, cuerpo, cabeceras)` le pide y devuelve `{ status, body }`; y `servirConSesion(t, ruta)` la sirve con quien llama ya resuelto (`QUIEN`) y las partes de la ruta, como hace el router.
- `ayudantes-e2e.js`: el arnés de los e2e del bridge, sin navegador. `abrirBridge(t, usuario, { roles, reglas, base })` arranca `server/index.js` en dos puertos libres con un HOME temporal, inicia sesión por API y devuelve `{ pedir, token }`: `pedir(ruta, { token, metodo, cuerpo })` pide a la API con o sin esa sesión. Cada prueba tiene el suyo y lo cierra al acabar.
- `supabase-falso.js`: sustituye Supabase por red dentro del proceso del bridge. Deja entrar solo con la contraseña de la prueba y da el perfil del usuario que se le pasa. El equipo empieza por ese usuario y se da de alta, se cambia y se borra, con su conocimiento; guarda los roles que se le pasen y da las reglas que se le pasen. Con `base`, la instancia tiene esa base de conocimiento con la clave del dueño, y la propia base responde a quién abre esa clave, a sus proyectos y a las claves de poder nuevas; sin ella, la instancia no tiene base.
- `constantes.js`: las del arnés (puertos, esperas, credenciales y el tiempo máximo de un e2e, `E2E`) y la sesión de prueba de `servirConSesion` (`QUIEN`).
