import unpackage from '@packager/../lib/unpackager.js';
import {isProjectFile} from './open-files';

const PACKAGED_EXTENSION = /\.(html?|zip)$/i;

const pause = () => new Promise((resolve) => setTimeout(resolve));

/** @returns {{name: string, file: File, status: string}[]} */
export const createItems = (files) => files.map((file) => ({
  name: file.name,
  file,
  status: isProjectFile(file.name) ? 'project' : 'waiting'
}));

/**
 * Unpackages one file at a time, so many large files do not fill the memory at once.
 * Files are only ever read as data. Nothing in them is run or added to the page.
 */
export const unpackageItems = async (items, {isCancelled, onChange}) => {
  for (const item of items) {
    if (item.status !== 'waiting') continue;
    if (isCancelled()) {
      item.status = 'cancelled';
      onChange();
      continue;
    }
    item.status = 'busy';
    onChange();
    await pause();
    try {
      const {type, data} = await unpackage(item.file);
      item.project = new File([data], `${item.name.replace(PACKAGED_EXTENSION, '')}.${type}`);
      item.status = 'done';
    } catch (e) {
      console.error(e);
      item.problem = e && e.code;
      item.status = 'failed';
    }
    onChange();
  }
};
