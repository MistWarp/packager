import {webcrypto} from 'crypto';
import {assignCloudServer, getCloudId, keepOwnCloudId, MISTWARP_SERVER, TURBOWARP_SERVER} from '../../src/p4/cloud-assignment';

const ID = 'abcdefghij0123456789';
let items;

beforeEach(() => {
  items = new Map();
  global.localStorage = {
    getItem: key => items.has(key) ? items.get(key) : null,
    setItem: (key, value) => items.set(key, String(value))
  };
  Object.defineProperty(global, 'crypto', {value: webcrypto, configurable: true});
});

const file = (name, meta) => ({projectId: null, uniqueId: `@${name}`, project: {analysis: {meta}}});
const onTurboWarp = {cloudHost: TURBOWARP_SERVER, id: null};

test('a file with no saved choice gets our server and an ID of its own', () => {
  const first = assignCloudServer(file('a.sb3'));
  expect(first.cloudHost).toBe(MISTWARP_SERVER);
  expect(first.id).toMatch(/^packaged-[a-z0-9]{20}$/);
  expect(assignCloudServer(file('b.sb3', {})).id).not.toBe(first.id);
});

test('the choice is remembered, even after settings are saved', () => {
  const first = assignCloudServer(file('a.sb3'));
  items.set('PackagerOptions.@a.sb3', '{"turbo":true}');
  expect(assignCloudServer(file('a.sb3'))).toEqual(first);
});

test('a Scratch project stays on TurboWarp', () => {
  expect(assignCloudServer({projectId: '123', uniqueId: '#123', project: {analysis: {}}})).toEqual(onTurboWarp);
});

test('a project with settings from an earlier version stays on TurboWarp after a reset', () => {
  items.set('PackagerOptions.@a.sb3', '{"turbo":true}');
  expect(assignCloudServer(file('a.sb3'))).toEqual(onTurboWarp);
  items.delete('PackagerOptions.@a.sb3');
  expect(assignCloudServer(file('a.sb3'))).toEqual(onTurboWarp);
});

test('a MistWarp file uses the same ID as copies packaged in the editor', () => {
  expect(assignCloudServer(file('a.sb3', {cloudServer: 'mistwarp', cloudId: ID})).id).toBe(`packaged-${ID}`);
  expect(assignCloudServer(file('b.sb3', {cloudServer: 'mistwarp', cloudId: '../x'})).id).not.toContain('..');
  expect(assignCloudServer(file('c.sb3', {cloudId: ID})).id).not.toContain(ID);
});

test('files with the same name keep their own IDs', () => {
  items.set('PackagerOptions.@a.sb3', '{"turbo":true}');
  assignCloudServer(file('a.sb3'));
  const other = ID.split('').reverse().join('');
  for (const cloudId of [ID, other]) {
    expect(assignCloudServer(file('a.sb3', {cloudServer: 'mistwarp', cloudId})).id).toBe(`packaged-${cloudId}`);
  }
  expect(assignCloudServer(file('a.sb3'))).toEqual(onTurboWarp);
});

test('imported settings bring an ID or server only when somebody typed it', () => {
  const current = {projectId: 'p4-@b.sb3', cloudVariables: {cloudHost: MISTWARP_SERVER}};
  const imported = (projectId, cloudHost, usesAutomaticId = false) => {
    const options = {projectId, cloudVariables: {cloudHost}};
    keepOwnCloudId(options, usesAutomaticId, current);
    return [options.projectId, options.cloudVariables.cloudHost];
  };
  expect(imported('p4-@a.sb3', TURBOWARP_SERVER)).toEqual(['p4-@b.sb3', MISTWARP_SERVER]);
  expect(imported('p4-@a.sb3', 'wss://example.net')).toEqual(['p4-@b.sb3', 'wss://example.net']);
  expect(imported('my-game', TURBOWARP_SERVER)).toEqual(['my-game', TURBOWARP_SERVER]);
  expect(imported('my-game', TURBOWARP_SERVER, true)).toEqual(['p4-@b.sb3', MISTWARP_SERVER]);
});

test('a damaged saved choice is replaced', () => {
  items.set('PackagerOptions.cloud.@a.sb3', 'nonsense');
  expect(assignCloudServer(file('a.sb3')).id).toMatch(/^packaged-/);
});

test('the assigned ID is only used with the assigned server and project ID', () => {
  const assignment = {cloudHost: MISTWARP_SERVER, id: `packaged-${ID}`};
  const defaults = {projectId: 'p4-@a.sb3', cloudVariables: {cloudHost: MISTWARP_SERVER}};
  const idFor = (cloudHost, projectId) =>
    getCloudId(assignment, {projectId, cloudVariables: {cloudHost}}, defaults);
  expect(idFor(MISTWARP_SERVER, 'p4-@a.sb3')).toBe(assignment.id);
  expect(idFor(TURBOWARP_SERVER, 'p4-@a.sb3')).toBe('');
  expect(idFor(MISTWARP_SERVER, 'typed')).toBe('');
  expect(getCloudId(onTurboWarp, {projectId: '1', cloudVariables: {cloudHost: TURBOWARP_SERVER}}, {projectId: '1'})).toBe('');
});
