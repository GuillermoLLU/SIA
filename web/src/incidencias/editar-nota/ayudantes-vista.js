import { esc } from '../../ui/html.js';

export const editorHtml = ({ issue, id, texto }) => `<form class="iss-note-edit" data-note-edit data-issue="${esc(issue)}" data-nota="${esc(id)}" novalidate>
    <textarea name="note" rows="3" aria-label="Editar la nota" data-marca="nota-editada">${esc(texto)}</textarea>
    <p class="iss-edit-err" data-marca="error-de-la-edicion" hidden></p>
    <footer><button type="button" class="lab-btn" data-edit-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="guardar-la-edicion">Guardar</button></footer>
  </form>`;
