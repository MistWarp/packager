import {md5hex} from 'fractch';
import {readMwpProject} from '@packager/../modules/project-file/index.ts';
import {turnOpusIntoWav} from '@packager/../modules/sound-compression/index.ts';

/**
 * @param {ArrayBuffer} buffer A .mwp file
 * @returns {Promise<ArrayBuffer>} The same project as an .sb3 file
 */
const openMwp = async (buffer) => {
  const project = new Blob([await readMwpProject(buffer)]);
  return (await turnOpusIntoWav(project, {hash: md5hex})).arrayBuffer();
};

export default openMwp;
