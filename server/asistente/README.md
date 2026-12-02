# asistente (bridge)

La mitad del bridge del dominio asistente: los chats con Copilot y lo que necesitan. Se migra feature a feature desde las carpetas sueltas de `server/` (ya solo queda `chats/`, con el socket y la lista de chats); de momento, los adjuntos de los chats, la cuenta de Copilot, cómo se lanza en cada chat, la carpeta en la que corre y su conversación. La mitad de la web está en [web/src/asistente](../../web/src/asistente/).

| Feature | Entrada |
|---|---|
| [subir-adjunto](subir-adjunto/) | `POST /api/upload` |
| [ver-adjunto](ver-adjunto/) | `GET /api/uploads/:nombre` |
| [cuenta-de-copilot](cuenta-de-copilot/) | La cuenta con la que corre Copilot y lo gastado, para su ruta, para avisar-del-fallo y para los chats |
| [ver-cuenta-de-copilot](ver-cuenta-de-copilot/) | `GET /api/providers/copilot` |
| [entrar-en-copilot](entrar-en-copilot/) | `POST /api/providers/copilot/login` |
| [ver-entrada-en-copilot](ver-entrada-en-copilot/) | `GET /api/providers/copilot/login` |
| [cancelar-entrada-en-copilot](cancelar-entrada-en-copilot/) | `POST /api/providers/copilot/cancel` |
| [salir-de-copilot](salir-de-copilot/) | `POST /api/providers/copilot/logout` |
| [encontrar-copilot](encontrar-copilot/) | Dónde está el CLI de Copilot, para lanzarlo y para los chats |
| [orden-de-copilot](orden-de-copilot/) | Qué se ejecuta para lanzarlo, para arrancar-chat y para la cuenta |
| [servidor-de-conocimiento](servidor-de-conocimiento/) | El servidor MCP de un chat, para los chats |
| [renombrar-servidor](renombrar-servidor/) | Un texto con el nombre vigente de ese servidor, para la carpeta de un chat y las skills que se bajan |
| [clave-de-los-repos](clave-de-los-repos/) | El entorno de Copilot sin la clave de GitHub de los repos, para los chats |
| [rincon-de-la-base](rincon-de-la-base/) | La carpeta de una base en el workspace, para la de sus chats y la de sus skills |
| [carpeta-del-chat](carpeta-del-chat/) | La carpeta en la que corre un chat, para los chats |
| [quitar-otras-bases](quitar-otras-bases/) | Quita del equipo las demás bases, cuando cambia la que se usa |
| [arrancar-chat](arrancar-chat/) | Arranca un chat con Copilot, para los chats |
| [contar-lo-que-dice](contar-lo-que-dice/) | Lo que pasa en un chat, en piezas de la conversación |
| [preguntar-a-la-persona](preguntar-a-la-persona/) | Lo que Copilot pregunta y los planes que propone |
| [aceptar-sin-preguntar](aceptar-sin-preguntar/) | Los permisos y el paso a «Auto», que se aceptan |
| [seguir-el-turno](seguir-el-turno/) | Cómo va el turno de un chat |
| [acabar-turno](acabar-turno/) | El final de un turno, para seguir-el-turno y enviar-a-copilot |
| [avisar-del-fallo](avisar-del-fallo/) | Lo que se ve cuando un turno acaba mal |
| [seguir-con-sesion](seguir-con-sesion/) | La sesión de Copilot ha vuelto, para los chats |
| [enviar-a-copilot](enviar-a-copilot/) | Manda a Copilot lo escrito, con sus imágenes |
| [enviar-lo-pendiente](enviar-lo-pendiente/) | Manda lo escrito mientras preguntaba |
| [decir-al-chat](decir-al-chat/) | Lo que escribe la persona, para los chats |
| [cambiar-modelo](cambiar-modelo/) | El modelo y el esfuerzo de un chat, para decir-al-chat |
| [parar-chat](parar-chat/) | Para un chat, para los chats y decir-al-chat |
| [contestar-al-chat](contestar-al-chat/) | Contesta a lo que pregunta, para los chats |
| [ponerse-al-dia](ponerse-al-dia/) | Lo que recibe quien se engancha a un chat |

`server/index.js` reparte `/api/upload`, `/api/uploads` y `/api/providers` por método y forma de la ruta a la de cada feature; lo que no es de ninguna da 404. Las de adjuntos las crea con la carpeta de adjuntos del workspace, que vacía al arrancar. Para la cuenta crea cómo se lanza Copilot (con orden-de-copilot y el entorno sin claves de GitHub), que da a cuenta-de-copilot, a salir-de-copilot y a la entrada; la cuenta se la da a su ruta, a avisar-del-fallo y a los chats, y la entrada, a sus tres rutas. Cuando una entrada acaba bien, avisa a los chats que esperaban sesión; al cerrar SIA, cancela la que haya a medias (no si se mata el proceso a la fuerza).

De las carpetas del workspace, crea la de las bases con rincon-de-la-base, y de ella la de las skills de cada una, que da a carpeta-del-chat y a las skills de conocimiento. A los chats les da si Copilot está (encontrar-copilot), su servidor de conocimiento (servidor-de-conocimiento), su entorno (clave-de-los-repos) y su carpeta (carpeta-del-chat); a carpeta-del-chat y a sincronizar-skills, renombrar-servidor. A quitar-otras-bases la llama cuando cambia la base en uso.

De la conversación, crea arrancar-chat con orden-de-copilot y quienes atienden lo que llega de Copilot, en orden: contar-lo-que-dice, preguntar-a-la-persona, aceptar-sin-preguntar y seguir-el-turno. Da acabar-turno a seguir-el-turno y a enviar-a-copilot; a acabar-turno, avisar-del-fallo (con la cuenta de Copilot) y enviar-lo-pendiente (con enviar-a-copilot); y a decir-al-chat, cambiar-modelo, parar-chat, enviar-a-copilot y enviar-lo-pendiente. A los chats les da arrancar-chat, enviar-a-copilot, decir-al-chat, parar-chat, contestar-al-chat, seguir-con-sesion y ponerse-al-dia.

## Compartido

Lo usan cuenta-de-copilot, salir-de-copilot y la entrada: `lanzar-copilot.js`: `crearLanzarCopilot({ spec, env, spawn, isWin })` → `(argumentos)`, que lanza el CLI de Copilot sin ventana y con el entorno de ese momento. Al cerrarlo se cierra también lo que haya lanzado él (el `copilot` de npm es un lanzador); en Windows se cierra solo el que se lanza.

Lo usan además arrancar-chat, enviar-a-copilot, cambiar-modelo, parar-chat y aceptar-sin-preguntar: `motivo.js`, `motivoDe(error)`, lo que se dice de un fallo de Copilot: que no está instalado o su mensaje. Va en una línea y hasta 300 caracteres (`en-una-linea.js`, `enUnaLinea(texto)`, que usa también arrancar-chat).

Lo usan las features de la conversación:

- `anotar.js`: `anotar(chat, piezas)` guarda unas piezas en la conversación de un chat, hasta las últimas 4000, y las cuenta. La usan contar-lo-que-dice, avisar-del-fallo, seguir-con-sesion, decir-al-chat, parar-chat, contestar-al-chat y preguntar-a-la-persona.
- `contar.js`: `contar(chat, mensaje)` manda un mensaje a quien mira el chat y, antes, el texto que esperara su tanda (`soltar-texto.js`, `soltarTexto(chat)`, que usa también seguir-el-turno). La usan acabar-turno, cambiar-modelo y preguntar-a-la-persona.
- `quitar-pregunta.js`: `quitarPregunta(chat, requestId)` olvida una pregunta y lo cuenta. La usan decir-al-chat, parar-chat y contestar-al-chat.
- `evento.js`: `eventoDe(mensaje)`, el evento de lo que llega de Copilot, o `null`. La usan contar-lo-que-dice, preguntar-a-la-persona, aceptar-sin-preguntar y seguir-el-turno.

Lo usan entrar-en-copilot, ver-entrada-en-copilot y cancelar-entrada-en-copilot: `entrada.js`, `crearEntrada({ lanzar, alEntrar })` → `{ arrancar, comoVa, cancelar }`, la entrada por código de dispositivo, una como mucho a la vez. `arrancar` lanza `copilot login --device-code` (o sigue con la que haya en marcha), espera hasta 8 segundos a que diga el código (si no, la deja y lo dice) y da cómo va: `{ running, ok, error, url, code }`. Caduca a los 15 minutos. Cada entrada (`entrada-nueva.js`) lee el código de lo que dice Copilot, del que guarda los últimos 20 000 caracteres (`ayudantes-entrada.js`), y acaba cuando Copilot se cierra, se cancela o caduca. `alEntrar` se llama si ha acabado bien.

En `pruebas/` están sus propias pruebas, con sus mutantes y lo que solo usan ellas (en `ayudantes.js`, la entrada de prueba, `conEntrada`), y lo que comparten las de las features:

- El proceso falso (`procesoFalso`, en `ayudantes.js`), para cuenta-de-copilot, salir-de-copilot y arrancar-chat, y quien lo lanza (`lanzadorFalso`), para las dos primeras.
- El chat falso (`chatFalso`, en `ayudantes-chat.js`), para las features de la conversación, y los eventos de Copilot (`eventoDeCopilot`), para aceptar-sin-preguntar, contar-lo-que-dice, preguntar-a-la-persona y seguir-el-turno.
- Un Copilot falso (`copilot-falso.js`, con `ayudantes-copilot.js`) que el arnés pone al principio del `PATH` (`ayudantes-e2e.js`: `abrirConCopilot`, que dice además si la entrada sigue viva o se quedó suelta al cerrar el bridge), para los e2e de las rutas de la cuenta; y, sobre él, un chat abierto por el socket (`ayudantes-e2e-chat.js`: `abrirChat`), para los de la conversación. Lo que se le dice con forma de guion (`ayudantes-guion.js`) es lo que ese Copilot manda.
- La carpeta temporal (`carpetaTemporal`, en `ayudantes-carpetas.js`), para las features que tocan el disco.
- En `constantes.js`, la entrada en marcha que esperan los e2e de entrar, ver y cancelar la entrada (`EN_MARCHA`).

## Quién puede qué

Todas las rutas piden sesión de SIA menos ver un adjunto, porque una imagen en la página no lleva cabeceras: solo responde a esta máquina y hay que saber su nombre ([sesion-exigida](../acceso/sesion-exigida/)). La cuenta de Copilot es la de quien usa el equipo.

## Datos

Es dueño de los adjuntos de los chats: ficheros en el workspace de este equipo (`uploads/`), que solo puede leer quien lo usa y que duran hasta el siguiente arranque del bridge, que vacía la carpeta. No van a ninguna base. También de las carpetas en las que corren los chats (`modes/` en el rincón de cada base, o en el workspace sin base) y del guion de la clave de los repos (`.repo-env.sh`). La sesión de Copilot la guarda su CLI; aquí solo están, en memoria, la entrada en marcha y la conversación de cada chat, que dura lo que su proceso.
