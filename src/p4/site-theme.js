import {ACCENT_MAP, ACCENT_DEFAULT} from '@packager/../lib/themes/accents.js';
import {contrastRatio, ensureColorContrast} from '@packager/../lib/themes/color-contrast.js';

const readSiteTheme = () => {
  try {
    const theme = JSON.parse(localStorage.getItem('tw:theme'));
    return theme && typeof theme === 'object' ? theme : {};
  } catch (e) {
    return {};
  }
};

const siteTheme = readSiteTheme();

/** 'light', 'dark' or null when the site follows the system */
export const siteAppearance = typeof siteTheme.gui === 'string' ? (siteTheme.gui === 'light' ? 'light' : 'dark') : null;

/**
 * @param {'light'|'dark'} appearance
 * @returns {Record<string, string>} CSS variables for the accent chosen on mistwarp.org
 */
export const getAccentVariables = (appearance, name = siteTheme.accent) => {
  const accent = Object.prototype.hasOwnProperty.call(ACCENT_MAP, name) ? name : ACCENT_DEFAULT;
  const colors = ACCENT_MAP[accent].guiColors;
  const main = colors['looks-secondary'];
  const background = appearance === 'dark' ? '#262626' : '#f0eff2';
  const preferredText = colors['accent-text'];
  return {
    '--accent': main,
    '--accent-text': ensureColorContrast(
      preferredText && contrastRatio(preferredText, background) >= 4.5 ? preferredText : main, background, 4.5
    ),
    '--accent-contrast': contrastRatio(main, '#ffffff') >= 1.91 ? '#ffffff' : '#111111',
    '--bar-image': colors['menu-bar-background-image'] || 'none'
  };
};
