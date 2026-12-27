export const MAIN_FORMATS = [
  {target: 'html', key: 'html', icon: 'file-code'},
  {target: 'zip', key: 'zip', icon: 'globe'},
  {target: 'electron-win32', key: 'windows', icon: 'monitor'},
  {target: 'webview-mac', key: 'mac', icon: 'laptop'},
  {target: 'electron-linux64', key: 'linux', icon: 'terminal'}
];

export const OTHER_FORMATS = [
  {target: 'zip-one-asset', key: 'zip-one-asset'},
  {target: 'electron-win64', key: 'application-win64', type: 'Electron'},
  {target: 'electron-win-arm', key: 'application-win-arm', type: 'Electron'},
  {target: 'electron-mac', key: 'application-mac', type: 'Electron'},
  {target: 'electron-linux-arm32', key: 'application-linux-arm32', type: 'Electron'},
  {target: 'electron-linux-arm64', key: 'application-linux-arm64', type: 'Electron'},
  {target: 'nwjs-win32', key: 'application-win32', type: 'NW.js'},
  {target: 'nwjs-win64', key: 'application-win64', type: 'NW.js'},
  {target: 'nwjs-mac', key: 'application-mac', type: 'NW.js'},
  {target: 'nwjs-linux-x64', key: 'application-linux64', type: 'NW.js'}
];

export const isWebFormat = (target) => ['html', 'zip', 'zip-one-asset'].includes(target);

export const getOtherFormatName = ({key, type}, translate) => translate(`options.${key}`).replace('{type}', type);

export const getFormatName = (target, translate) => {
  const main = MAIN_FORMATS.find((format) => format.target === target);
  if (main) return translate(`formats.${main.key}`);
  const other = OTHER_FORMATS.find((format) => format.target === target);
  return other ? getOtherFormatName(other, translate) : target;
};
