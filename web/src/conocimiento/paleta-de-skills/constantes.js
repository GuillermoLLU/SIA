export const MAX_DESCRIPCION = 2000;
export const RECIEN_ABIERTA_MS = 500;
export const SIN_CHAT = 'Abre un chat primero para poder aplicar una skill.';
export const SIN_SKILLS = 'No hay skills en tu base de conocimiento.';
export const FALTA_DESCRIBIR = 'Describe la funcionalidad que buscas.';
export const MUY_LARGA = 'La descripción admite como mucho 2000 caracteres.';
export const MARCADO = `<div class="palette-overlay" id="skills-palette" data-marca="paleta" hidden>
  <div class="palette">
    <input class="palette-input" id="palette-input" data-marca="buscar-skill" type="text" placeholder="Buscar skill…" autocomplete="off" spellcheck="false" />
    <ul class="palette-list" id="palette-list"></ul>
    <div class="palette-finder">
      <span class="finder-label">¿No sabes cuál?</span>
      <input class="finder-input" id="palette-finder" data-marca="describir-skill" type="text" autocomplete="off" spellcheck="false" placeholder="Describe la funcionalidad y pulsa Enter…" />
    </div>
    <div class="palette-finder-err" id="palette-finder-err" data-marca="problema-al-describir" hidden></div>
    <footer class="palette-hints">
      <span><span class="kbd">↑↓</span> navegar</span>
      <span><span class="kbd">⏎</span> aplicar</span>
      <span><span class="kbd">esc</span> cerrar</span>
      <span class="palette-shortcut"><span class="kbd">⌘K</span></span>
    </footer>
  </div>
</div>`;
