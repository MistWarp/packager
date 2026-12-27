export const MISTWARP_SERVER = 'wss://cloud.mistwarp.org';
export const TURBOWARP_SERVER = 'wss://clouddata.turbowarp.org';

const CLOUD_ID = /^[a-z0-9]{20}$/;
const SAVED_ASSIGNMENT = /^packaged-[a-z0-9]{20}$/;
const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const ON_TURBOWARP = 'turbowarp';
const AUTOMATIC_ID = /^(?:editor|p4|packaged)-/;

const randomId = () => {
  let id = '';
  while (id.length < 20) {
    for (const byte of crypto.getRandomValues(new Uint8Array(32))) {
      if (byte < 252 && id.length < 20) {
        id += LETTERS[byte % LETTERS.length];
      }
    }
  }
  return id;
};

const onTurboWarp = {cloudHost: TURBOWARP_SERVER, id: null};

/**
 * Decides once per project where its packaged copies keep cloud variables, and remembers it.
 * Must be called before anything saves the project's settings.
 * @returns {{cloudHost: string, id: string|null}} A null id means "use the project ID option".
 */
export const assignCloudServer = projectData => {
  const {cloudServer, cloudId} = projectData.project.analysis.meta || {};
  if (projectData.projectId) {
    return onTurboWarp;
  }
  if (cloudServer === 'mistwarp' && CLOUD_ID.test(cloudId)) {
    return {cloudHost: MISTWARP_SERVER, id: `packaged-${cloudId}`};
  }
  const key = `PackagerOptions.cloud.${projectData.uniqueId}`;
  let saved = localStorage.getItem(key);
  if (saved !== ON_TURBOWARP && !SAVED_ASSIGNMENT.test(saved)) {
    const hasSavedSettings = localStorage.getItem(`PackagerOptions.${projectData.uniqueId}`) !== null;
    saved = hasSavedSettings ? ON_TURBOWARP : `packaged-${randomId()}`;
    localStorage.setItem(key, saved);
  }
  return saved === ON_TURBOWARP ? onTurboWarp : {cloudHost: MISTWARP_SERVER, id: saved};
};

/**
 * The ID sent to the cloud variable server, or '' to send the project ID option.
 */
export const getCloudId = (assignment, options, defaultOptions) => {
  const isUnchanged = options.cloudVariables.cloudHost === assignment.cloudHost &&
    options.projectId === defaultOptions.projectId;
  return isUnchanged && assignment.id ? assignment.id : '';
};

/**
 * Settings saved for one project must not make another project share its values,
 * so only an ID or server that somebody typed is imported.
 */
export const keepOwnCloudId = (imported, usesAutomaticId, current) => {
  if (!usesAutomaticId && !AUTOMATIC_ID.test(imported.projectId)) {
    return;
  }
  imported.projectId = current.projectId;
  if ([MISTWARP_SERVER, TURBOWARP_SERVER].includes(imported.cloudVariables.cloudHost)) {
    imported.cloudVariables.cloudHost = current.cloudVariables.cloudHost;
  }
};
