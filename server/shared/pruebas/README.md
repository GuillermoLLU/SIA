# Ayudantes de prueba del bridge (compartido global)

El arnés de los e2e del bridge, sin navegador, que comparten las pruebas del dominio acceso (candado-echado, sesion-exigida, vista-exigida y las de roles) y de fuera de él: las de usuarios (`server/users`), que aún no está en un dominio. Solo lo usan las pruebas; el producto no importa nada de aquí.

- `ayudantes-e2e.js`: `abrirBridge(t, usuario, { roles, reglas })` arranca el bridge real en dos puertos libres con un HOME temporal, inicia sesión por API y devuelve `{ pedir, token }`: `pedir(ruta, { token, metodo, cuerpo })` pide a la API con o sin esa sesión. Cada prueba tiene el suyo y lo cierra al acabar.
- `supabase-falso.js`: sustituye Supabase por red dentro del proceso del bridge. Deja entrar solo con la contraseña de la prueba y da el perfil del usuario que se le pasa; da a ese mismo usuario como única persona del equipo; guarda los roles que se le pasen y da las reglas que se le pasen; y da vacíos los accesos a las bases y las claves.
- `constantes.js`: las del arnés: puertos, esperas, credenciales y el tiempo máximo de un e2e (`E2E`).
