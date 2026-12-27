export const extractProjectId = (text) => {
  const match = text.match(/\d+/);
  if (!match) {
    return '';
  }
  return match[0];
};

export const isValidURL = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (e) {
    return false;
  }
};

export const getTitleFromURL = (url) => {
  const match = url.match(/\/([^\/]+)\.(?:sb[23]?|mwp)$/);
  if (match) {
    return match[1];
  }
  return '';
};

const isMistWarpHost = (host) => host === 'mistwarp.org' || host.endsWith('.mistwarp.org');

/**
 * @param {string} text What somebody typed or pasted
 * @returns {{type: 'id'|'url'|'mistwarp'|'invalid', value: string}}
 */
export const parseProjectLink = (text) => {
  const trimmed = text.trim();
  if (/^#?\d+$/.test(trimmed)) {
    return {type: 'id', value: trimmed.replace('#', '')};
  }
  const link = /^(?:www\.)?(?:scratch\.mit\.edu|mistwarp\.org)\//i.test(trimmed) ? `https://${trimmed}` : trimmed;
  if (!isValidURL(link)) {
    return {type: 'invalid', value: trimmed};
  }
  const {hostname, pathname} = new URL(link);
  if (hostname === 'scratch.mit.edu' || hostname === 'www.scratch.mit.edu') {
    const match = pathname.match(/^\/projects\/(\d+)/);
    return match ? {type: 'id', value: match[1]} : {type: 'invalid', value: trimmed};
  }
  const isFile = /\.(?:sb[23]?|mwp)$/i.test(pathname);
  if (isMistWarpHost(hostname) && !isFile) {
    return {type: 'mistwarp', value: trimmed};
  }
  return {type: 'url', value: link};
};
