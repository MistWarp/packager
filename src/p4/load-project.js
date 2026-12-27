import {AbortError, UserError} from '@packager/common/errors';
import {downloadProject} from '@packager/packager/download-project';
import request from '@packager/common/request';
import {readAsArrayBuffer} from '@packager/common/readers';
import getProjectMetadata from './get-project-metadata';
import {getTitleFromURL, parseProjectLink} from './url-utils';
import {isMistWarpFile} from './open-files';
import {checkEntrySizes, checkProjectSize, openAnySize} from './large-projects';
import {_} from '../locales';

const readSource = async (task, source) => {
  const requestProject = (url) => request({
    url,
    type: 'arraybuffer',
    abortTarget: task,
    progressCallback: (value) => task.setProgress(value)
  });

  if (source.file) {
    const {file} = source;
    return {
      projectId: null,
      uniqueId: `@${file.name}`,
      title: file.name,
      isMistWarp: isMistWarpFile(file.name),
      buffer: await readAsArrayBuffer(file)
    };
  }

  const {type, value} = parseProjectLink(source.link);
  if (type === 'mistwarp') {
    throw new UserError(_.translate('start.mistwarpLink'));
  }
  if (type === 'invalid') {
    throw new UserError(_.translate('select.invalidUrl'));
  }
  if (type === 'url') {
    task.setProgressText(_.translate('progress.loadingProjectData'));
    return {
      projectId: null,
      uniqueId: `$${value}`,
      title: getTitleFromURL(value),
      isMistWarp: isMistWarpFile(new URL(value).pathname),
      buffer: await requestProject(value)
    };
  }
  task.setProgressText(_.translate('progress.loadingProjectMetadata'));
  const {title, token} = await getProjectMetadata(value);
  if (task.aborted) throw new AbortError();
  task.setProgressText(_.translate('progress.loadingProjectData'));
  const query = token ? `?token=${encodeURIComponent(token)}` : '';
  return {
    projectId: value,
    uniqueId: `#${value}`,
    title,
    isMistWarp: false,
    buffer: await requestProject(`https://projects.scratch.mit.edu/${value}${query}`)
  };
};

/**
 * @param {import('./task').default} task
 * @param {{file: File}|{link: string}} source
 */
const loadProject = async (task, source) => {
  task.setProgressText(_.translate('start.opening'));
  const {buffer, isMistWarp, ...details} = await readSource(task, source);
  if (task.aborted) throw new AbortError();

  const controller = new AbortController();
  task.whenAbort(() => controller.abort());
  const onProgress = (type, loaded, total) => {
    if (type === 'assets') {
      task.setProgressText(
        _.translate('progress.loadingAssets')
          .replace('{complete}', loaded)
          .replace('{total}', total)
      );
      task.setProgress(loaded / total);
    } else if (type === 'compress') {
      task.setProgressText(_.translate('progress.compressingProject'));
      task.setProgress(loaded);
    }
  };
  try {
    const open = async (anySize) => {
      if (isMistWarp) {
        const {default: openMwp} = await import(/* webpackChunkName: "open-mwp" */ './open-mwp');
        return openMwp(buffer, {signal: controller.signal, anySize});
      }
      if (!anySize) checkProjectSize(buffer);
      await checkEntrySizes(buffer);
      return buffer;
    };
    const project = await openAnySize(source.file || buffer, (anySize) => open(anySize).catch((e) => {
      throw task.aborted ? new AbortError() : e;
    }));
    return {
      ...details,
      size: buffer.byteLength,
      project: await downloadProject(project, onProgress, controller.signal)
    };
  } catch (e) {
    if (e && e.declined) {
      task.done();
      task.abort();
      throw new AbortError();
    }
    if (source.file && !task.aborted && !(e && (e.url || e.name === 'ChunkLoadError'))) {
      console.error(e);
      throw new UserError(_.translate('start.damaged'));
    }
    throw e;
  }
};

export default loadProject;
