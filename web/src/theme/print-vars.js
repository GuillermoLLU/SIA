import { THEME_KEY } from './keys.js';
import { lightVars } from './print-vars-helpers.js';

export const currentLightVars = () => lightVars(localStorage.getItem(THEME_KEY));
