# poner-al-dia-skills (bridge)

Al conectarse alguien a los chats, baja las skills de la base en uso si hace más de un minuto que no se bajaban (o nunca), en segundo plano: las ve el siguiente chat. Sin base no hace nada.

## Cómo se invoca

`crearPonerAlDiaSkills(sincronizar, ultimas)` → `(base)`, desde `server/index.js`, que la crea con la bajada de skills y el mapa de cuándo se bajaron las de cada base, que apunta [sincronizar-skills](../sincronizar-skills/), y se la da a los chats (`server/chats/bridge.js`).

## De qué depende

Solo de lo que le pasa la composición.
