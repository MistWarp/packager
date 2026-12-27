const PROJECT_FILE = /\.(?:mwp|sb[23]?)$/i;
const PACKAGED_FILE = /\.(?:html?|zip)$/i;
const SETTINGS_FILE = /\.json$/i;

export const PROJECT_TYPES = ['.mwp', '.sb3', '.sb2', '.sb'];
export const PACKAGED_TYPES = ['.html', '.htm', '.zip'];

export const isProjectFile = (name) => PROJECT_FILE.test(name);
export const isMistWarpFile = (name) => /\.mwp$/i.test(name);

/**
 * Decides what to do with files somebody dropped or chose.
 * @param {File[]} files
 * @param {{acceptSettings?: boolean}} options
 * @returns {{action: 'package'|'unpackage'|'settings'|'too-many'|'unknown', files: File[]}}
 */
export const sortFiles = (files, {acceptSettings = false} = {}) => {
  const projects = files.filter((file) => PROJECT_FILE.test(file.name));
  const packaged = files.filter((file) => PACKAGED_FILE.test(file.name));
  if (packaged.length) {
    return {action: 'unpackage', files: files.filter((file) => projects.includes(file) || packaged.includes(file))};
  }
  if (projects.length) {
    return {action: projects.length === 1 ? 'package' : 'too-many', files: projects};
  }
  if (acceptSettings && files.length === 1 && SETTINGS_FILE.test(files[0].name)) {
    return {action: 'settings', files};
  }
  return {action: 'unknown', files};
};
