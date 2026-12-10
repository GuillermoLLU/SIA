# resolver-issue (bridge)

`POST /api/issues/:id/resolve { note, what, how, prevent, lang, step, message }`: confirmar Resolver. Solo sobre una issue de la foto que sea de quien llama (su responsable en Remedy o cogida por él en SIA) y aún abierta (Asignada, En curso o Pendiente, también una escalada): la web lo enseña así, pero el bridge no se fía de lo que le llegue (`compartido/resoluble.js`). Comprueba otra vez lo que no puede faltar, aunque se salte el paso de la pantalla: las notas del método en Remedy, los cuatro textos (la nota interna de resolución; si ya está la de Remedy y no se escribe otra, vale esa) y el mensaje al centro. Las notas del método son las de Remedy y las escritas en SIA con su etiqueta, internas o públicas (`compartido/notas-del-equipo.js`).

Si cumple:

1. **El grupo del escalado:** si su escalado (el primer Jira de su número de proveedor) ya está resuelto según lo último que sabe el vigía de los escalados ([vigilar-los-jira](../vigilar-los-jira/)), las demás abiertas de la foto con ese mismo Jira, de quien sean, en el orden de la regla básica (las más antiguas de mayor prioridad primero): `group: { key, issues: [{ id, text }] }` (`ayudantes-grupo.js`, `grupoDelEscalado`, con el comparador de la cola y la regla básica del compartido). Sin escalado, con él sin resolver o sin más que dependan de él, no va.
1. **En Remedy**, la incidencia pasa a Resuelta, con el motivo «acción adicional innecesaria» (`No Further Action Required`) y la nota de cierre como su resolución (Remedy la exige). Si Remedy no lo acepta, no se resuelve: ni notas ni se borra el borrador, y el error lo dice. Sin Remedy (con el CSV), no se escribe nada allí (`resolved: false`).
2. **La nota `[RESOLUCION]`**, interna, con la nota de cierre (solo la deja Resolver), y **el mensaje de resolución al centro**, como nota pública: el que llega (`message`, el que se ha visto y quizá retocado en el informe) o, si no llega o va vacío, uno compuesto con lo escrito en cada pregunta (qué ha ocurrido, cómo se ha resuelto y qué se hará para que no se repita, bajo su título y sin las fichas de imagen), en forma de carta («Hola,» … «Gracias y un saludo,» y «Equipo de soporte»; en inglés si se eligió). Las dos quedan como notas del equipo en la base y, con Remedy, también como notas de trabajo; si Remedy no acepta una, se queda en SIA y se avisa (`warning`), sin error.
3. El borrador deja de hacer falta y se borra con sus imágenes; si no se puede borrar, se queda, sin impedir resolver.

Lo que llega se valida y lo que no cuadra se rechaza en vez de arreglarlo: un objeto con los cuatro textos (lo que falta, vacío), de hasta 20.000 caracteres cada uno, el idioma del mensaje al centro (`es` o `en`, `es` si no se dice), el paso del 1 al 5 (el 1 si no se dice) y, si llega, el mensaje como texto de hasta 20.000 caracteres. La categoría de cierre de antes ya no existe: si llega, no cuenta.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, sent: true, note: true, resolved, group?, warning? }` | Resuelta (`resolved`: también en Remedy; `group`: las que dependen del mismo escalado, ya resuelto, para seguir con ellas) |
| 400 «El borrador no es válido.» | No es un objeto, un texto no es texto o el paso no es del 1 al 5 |
| 400 «Un texto pasa de 20.000 caracteres.» | Algún texto pasa de 20.000 |
| 400 «Ese idioma no está.» | Otro idioma |
| 400 «Falta: …» | Falta uno de los cuatro textos, que se dice |
| 400 «El mensaje al centro no es válido.» | El mensaje no es un texto o pasa de 20.000 |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 409 «Para escribir la nota de cierre faltan en Remedy: …» | Faltan notas del método, que se dicen |
| Estado de Remedy «Remedy no la ha resuelto: motivo» | Remedy no la pasa a Resuelta (503 si no dice estado) |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaResolverIssue({ foto, platform, borradores, enRemedy })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/resolve`. Lo hace `resolverIssue` (`ayudantes-resolver.js`) con la E/S que le llega; lo que llega, `ayudantes-campos.js`; las notas del método y los textos, `ayudantes.js`; y lo que se escribe al cerrar (los valores de Remedy, el mensaje en forma de carta y las dos notas), `ayudantes-cierre.js`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), la escritura en Remedy (`compartido/remedy.js`, `escrituraEnRemedy`, que le da la composición), si es suya y se puede resolver (`compartido/resoluble.js`), las notas del método (`compartido/notas-del-metodo.js`) y las del equipo (`compartido/notas-del-equipo.js`), si un texto tiene algo escrito (`compartido/con-texto.js`), si lo que llega es un objeto (`compartido/es-objeto.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `comoNotasDeSia`, `enRemedyFalso`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Cómo se validan los campos de Resolver (`ayudantes-campos.js` y sus constantes) está duplicado en [guardar-borrador-de-resolver](../guardar-borrador-de-resolver/): solo lo usan las dos. La nota de trabajo de Remedy de una nota de SIA («[ETIQUETA] texto», interna o pública) es copia de la de [anotar-issue](../anotar-issue/), que no deja escribir a mano la de resolución. Las unitarias de sus ayudantes llevan sus mutantes (`pruebas/mutantes.js`).
