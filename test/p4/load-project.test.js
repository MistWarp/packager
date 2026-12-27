/** @jest-environment jsdom */
jest.mock('../../src/locales', () => ({_: {translate: (key) => key}}));
jest.mock('@packager/packager/download-project', () => ({downloadProject: jest.fn(async (project) => project)}));
jest.mock('../../src/p4/open-mwp', () => ({__esModule: true, default: jest.fn()}));
jest.mock('@packager/common/readers', () => ({readAsArrayBuffer: async () => new ArrayBuffer(8)}));
import openMwp from '../../src/p4/open-mwp';
import loadProject from '../../src/p4/load-project';
import Task from '../../src/p4/task';

const tooLarge = () => Object.assign(new Error('large'), {code: 'project_too_large', part: 'project'});
const source = () => ({file: {name: 'big.mwp'}});

beforeEach(() => {
  openMwp.mockReset().mockImplementation(async (buffer, {anySize}) => {
    if (!anySize) throw tooLarge();
    return 'project';
  });
});

test('a very large project opens after one question', async () => {
  global.confirm = jest.fn(() => true);
  await expect(loadProject(new Task(), source())).resolves.toMatchObject({project: 'project'});
  expect(global.confirm).toHaveBeenCalledTimes(1);
});

test('saying no stops without an error', async () => {
  global.confirm = jest.fn(() => false);
  const task = new Task();
  await expect(loadProject(task, source())).rejects.toThrow('Aborted');
  expect(task.aborted).toBe(true);
});

test('a file that was already replaced by another is not asked about', async () => {
  global.confirm = jest.fn(() => false);
  const first = new Task();
  const loading = loadProject(first, source());
  const second = new Task();
  second.done = jest.fn();
  first.done = jest.fn();
  await expect(loading).rejects.toThrow('Aborted');
  expect(global.confirm).not.toHaveBeenCalled();
  expect(first.done).not.toHaveBeenCalled();
});
