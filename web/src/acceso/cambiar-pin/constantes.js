export const LARGO_PIN = 4;
export const SIN_ESTADO = 'No se pudo leer el estado del candado.';
export const MARCADO = `<section class="conn-card">
  <header class="conn-head"><span class="conn-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg></span><div><h3 data-marca="titulo-del-bloqueo">Bloqueo de pantalla</h3><p data-marca="explicacion-del-bloqueo">El PIN de 4 dígitos con el que se bloquea. Se guarda solo en esta máquina.</p></div></header>
  <div class="conn-row">
    <input class="settings-input" id="lock-current" data-marca="pin-actual" type="password" inputmode="numeric" placeholder="PIN actual" autocomplete="off" hidden />
    <input class="settings-input" id="lock-new" data-marca="pin-nuevo" type="password" inputmode="numeric" placeholder="PIN (4 dígitos)" autocomplete="new-password" />
    <input class="settings-input" id="lock-new2" data-marca="repetir-pin-nuevo" type="password" inputmode="numeric" placeholder="repite el PIN" autocomplete="new-password" />
    <button class="lab-btn primary" id="lock-save" data-marca="guardar-pin">Guardar</button>
  </div>
  <div class="settings-status" id="lock-status" data-marca="aviso-del-pin"></div>
</section>`;
