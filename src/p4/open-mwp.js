import {md5hex} from 'fractch';
import {readMwpProject} from '@packager/../modules/project-file/index.ts';
import {turnOpusIntoWav} from '@packager/../modules/sound-compression/index.ts';

/**
 * @param {ArrayBuffer} buffer A .mwp file
 * @param {AbortSignal} signal
 * @returns {Promise<ArrayBuffer>} The same project as an .sb3 file
 */
const openMwp = async (buffer, signal) => {
  const project = new Blob([await readMwpProject(buffer, {signal})]);
  return (await turnOpusIntoWav(project, {hash: md5hex})).arrayBuffer();
};

export default openMwp;
