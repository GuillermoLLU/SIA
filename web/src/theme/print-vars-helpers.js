import { uiVars } from './apply.js';
import { themeById, toggledTheme } from './themes.js';

export const lightVars = (themeId) => {
  const current = themeById(themeId);
  const light = current.dark ? toggledTheme(current.id) : current;
  return Object.entries(uiVars(light.ui)).map(([k, v]) => `${k}: ${v}`).join('; ');
};
