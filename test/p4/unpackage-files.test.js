/** @jest-environment jsdom */
import {TextDecoder, TextEncoder} from 'util';
Object.assign(global, {TextDecoder, TextEncoder});
jest.mock('@packager/../lib/unpackager.js', () => ({
  __esModule: true,
  default: jest.fn(async (file) => {
    if (file.name === 'bad.html') throw Object.assign(new Error('x'), {code: 'no-project'});
    return {type: 'sb3', data: new Uint8Array([1])};
  })
}), {virtual: false});
jest.mock('../../src/locales', () => ({_: {translate: (key) => key}}));
import unpackage from '@packager/../lib/unpackager.js';
import {createItems, unpackageItems} from '../../src/p4/unpackage-files';

beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));

test('one bad file does not stop the others', async () => {
  const items = createItems([{name: 'a.html'}, {name: 'bad.html'}, {name: 'c.sb3'}, {name: 'My game.zip'}]);
  const onChange = jest.fn();
  await unpackageItems(items, {onChange});
  expect(items.map(({status}) => status)).toEqual(['done', 'failed', 'project', 'done']);
  expect(items[1].problem).toBe('no-project');
  expect(items[3].project.name).toBe('My game.sb3');
  expect(onChange).toHaveBeenCalled();
});

test('cancelled files are skipped', async () => {
  const items = createItems([{name: 'a.html'}, {name: 'b.html'}]);
  await unpackageItems(items, {onChange: () => {
    if (items[0].status === 'busy') items[1].status = 'cancelled';
  }});
  expect(items.map(({status}) => status)).toEqual(['done', 'cancelled']);
});

describe('very large files', () => {
  const tooLarge = () => Object.assign(new Error('large'), {code: 'project_too_large', part: 'project'});
  const openLarge = async (file, {anySize}) => {
    if (!anySize) throw tooLarge();
    return {type: 'sb3', data: new Uint8Array([1])};
  };

  test.each([[true, 'done', 1], [false, 'cancelled', 0]])('ask first (%s)', async (reply, status, projects) => {
    unpackage.mockImplementationOnce(openLarge).mockImplementationOnce(openLarge);
    global.confirm = jest.fn(() => reply);
    const items = createItems([{name: 'big.html'}]);
    await unpackageItems(items, {onChange: () => {}});
    unpackage.mockReset();
    expect(global.confirm).toHaveBeenCalledTimes(1);
    expect(items[0].status).toBe(status);
    expect(items.filter(({project}) => project)).toHaveLength(projects);
  });
});
