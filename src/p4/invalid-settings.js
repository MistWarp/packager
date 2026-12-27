import {isWebFormat} from './formats';

const isNumberBetween = (value, min, max) => typeof value === 'number' && value >= min && value <= max;

/**
 * Finds the tab with a setting that can't be packaged, including tabs that are not on the page right now.
 * @returns {string|null} ID of the tab
 */
const findInvalidTab = (options, hasCloudVariables) => {
  if (
    !isNumberBetween(options.framerate, 0, 240) ||
    !isNumberBetween(options.stageWidth, 1, 4096) ||
    !isNumberBetween(options.stageHeight, 1, 4096)
  ) {
    return 'playing';
  }
  if (
    options.cursor.type === 'custom' &&
    !(isNumberBetween(options.cursor.center.x, 0, Infinity) && isNumberBetween(options.cursor.center.y, 0, Infinity))
  ) {
    return 'controls';
  }
  const usesServer = ['ws', 'custom'].includes(options.cloudVariables.mode);
  if (hasCloudVariables && usesServer && !/^wss?:/.test(options.cloudVariables.cloudHost)) {
    return 'cloud';
  }
  if (
    !isWebFormat(options.target) &&
    !(/^[\w -]+$/.test(options.app.packageName) && /^\d+\.\d+\.\d+$/.test(options.app.version))
  ) {
    return 'app';
  }
  return null;
};

export default findInvalidTab;
