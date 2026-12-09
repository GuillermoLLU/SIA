# ver-categorizacion (bridge)

`GET /api/issues/:id/categorization`: lo que necesita la pestaña Categorización de una issue de la foto. El título (lo que el técnico añade al resumen de Remedy tras « - »: el resumen nace como «100297 Alta ECOM CADENAS BR 287» y queda «100297 Alta ECOM CADENAS BR 287 - Fallo botón escáner PDA») y la parte de antes, que no se toca (`base`); cuánto cabe de título para que el resumen no pase de los 100 caracteres de Helix (`titleMax`); el tipo de ticket de Remedy (`serviceType`); si se puede editar, porque es de quien llama (su responsable en Remedy o cogida por él en SIA, `editable`); y los catálogos de Remedy para los desplegables en cascada (`catalog: { product, operational }`, como filas): el de producto con el nombre de producto simulado `GESTION` para cada producto, y el operacional solo con las categorías de su tipo (las de petición, solo en una petición de servicio, `User Service Request`); y si es un bug escalado (`bug`: BUG DEL SISTEMA con la etiqueta ITD y su ticket en el número de proveedor), cuya operacional es solo BUG DEL SISTEMA y no se cambia. En cualquier otra, BUG DEL SISTEMA no sale: solo la pone SIA al escalar a un N3.

| Respuesta | Cuándo |
|---|---|
| 200 `{ title, base, titleMax, serviceType, editable, bug, catalog }` | Está en la foto y hay Remedy |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «La categorización se elige del catálogo de Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.» | Sin Remedy (con el CSV) |
| Estado de Remedy | No se pueden leer sus catálogos, con su motivo |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerCategorizacion({ foto, platform, catalogos })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/categorization`. Lo que devuelve lo arma `categorizacionDe` (`ayudantes.js`).

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`), los catálogos de Remedy (`compartido/remedy.js`, `catalogosDeRemedy`; los dos se los da la composición), las reglas de la categorización (`compartido/ayudantes-categorizacion.js`: el resumen partido, lo que cabe de título y el catálogo del ticket), si es suya (`compartido/es-mia.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`CATALOGO`, `PRODUCTO`, `RESUMEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Guardar lo que se elige en la pestaña es de [categorizar-issue](../categorizar-issue/). Las unitarias de `ayudantes.js` llevan sus mutantes (`pruebas/mutantes.js`).
