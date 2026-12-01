# acceso (web)

Quién ve la pantalla de SIA. Por ahora, el candado: echarlo, cambiar su PIN y la puerta que tapa la pantalla hasta darlo. La mitad del bridge está en [server/acceso](../../../server/acceso/).

| Feature | Qué hace | Por dónde entra |
|---|---|---|
| [bloquear](bloquear/) | Echa el candado; la primera vez pide elegir el PIN | Arrastrar la inicial de la barra de arriba, que pulsa `#lock-btn` |
| [cambiar-pin](cambiar-pin/) | Pone o cambia el PIN | Configuración → Seguridad |
| [desbloquear](desbloquear/) | Tapa la pantalla hasta dar el PIN | Sale sola: al abrir SIA con el candado echado, al bloquear y cuando el bridge responde 423 |

## Compartido

- `compartido/digitos.js`: se queda con las cifras de lo escrito, hasta el largo del PIN. Lo usan las tres.
- `compartido/pruebas/ayudantes-dom.js`: el DOM simulado de las unitarias (happy-dom) y cómo escribir, pulsar o teclear en él.
- `compartido/pruebas/ayudantes-e2e.js`: el arnés de los e2e de pantalla. Arranca el bridge real en dos puertos libres con un HOME temporal, sustituye Supabase por red dentro de su proceso (`supabase-falso.js`, con el inicio de sesión y `platform_whoami`), sirve la web con Vite en un puerto que da el sistema, abre el Google Chrome del equipo sin ventana y crea la sesión por API. Cada prueba tiene los suyos y los cierra al acabar.

## Datos

La web no guarda nada del candado: el estado y el PIN son del bridge.
