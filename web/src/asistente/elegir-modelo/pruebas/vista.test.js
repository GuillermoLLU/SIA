import { test } from 'node:test';
import assert from 'node:assert/strict';
import { menuDelEsfuerzoHtml, menuDelModeloHtml } from '../ayudantes-vista.js';
import { DE_ID_RARO, DE_VARIOS, META } from './constantes.js';

test('el menú lleva su título, lo que va y las opciones, con la pista si la hay y la que va marcada', () => {
  assert.equal(menuDelModeloHtml(META), '<div class="cv-menu-head"><b>Modelo del chat</b><small>GPT &lt;Sol&gt;</small></div><div class="cv-menu-section"><button type="button" class="cv-menu-choice" data-marca="opcion-del-menu" data-orden="/model auto" aria-pressed="false"><i></i><span class="cv-menu-name">Auto</span><small>elige Copilot por ti</small></button><button type="button" class="cv-menu-choice on" data-marca="opcion-del-menu" data-orden="/model sol" aria-pressed="true"><i></i><span class="cv-menu-name">GPT &lt;Sol&gt;</span><small>×3 &lt;i&gt;</small></button></div>');
});

test('el del esfuerzo, sin pista no la pinta', () => {
  assert.match(menuDelEsfuerzoHtml(META), /Esfuerzo al pensar<\/b><small>low<\/small>.*<span class="cv-menu-name">raro<\/span><\/button><\/div>$/);
});

test('con varios proveedores, cada grupo lleva su nombre', () => {
  assert.equal(menuDelModeloHtml(DE_VARIOS).match(/cv-menu-group">[^<]+/g).join(), 'cv-menu-group">GitHub Copilot,cv-menu-group">Acme &lt;i&gt;');
});

test('los grupos van seguidos', () => assert.match(menuDelModeloHtml(DE_VARIOS), /<\/button><\/div><div class="cv-menu-section">/));

test('lo que se le dice al chat va escapado', () => assert.match(menuDelModeloHtml(DE_ID_RARO), /data-orden="\/model a&quot;b"/));
