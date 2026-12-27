import getProjectMetadata from '../../src/p4/get-project-metadata';
import request from '@packager/common/request';
import {CannotAccessProjectError, HTTPError, UnknownNetworkError, UserError} from '@packager/common/errors';

jest.mock('../../src/locales', () => ({_: {translate: (key) => key}}));
jest.mock('@packager/common/request', () => ({__esModule: true, default: jest.fn()}));

beforeEach(() => request.mockReset());

test('asks only the MistWarp relay for the title and token', async () => {
  request.mockResolvedValue({title: 'Cat', token: '1_a'});
  expect(await getProjectMetadata('123')).toEqual({title: 'Cat', token: '1_a'});
  expect(request.mock.calls).toEqual([[{url: 'https://relay.mistwarp.org/v1/scratch/123', type: 'json'}]]);
});

test('says when a project cannot be accessed', async () => {
  request.mockRejectedValue(new HTTPError('missing', 404));
  await expect(getProjectMetadata('123')).rejects.toBeInstanceOf(CannotAccessProjectError);
});

test.each([[429, 'select.importBusy'], [403, 'select.importUnavailable'], [502, 'select.importUnavailable'],
  [503, 'select.importUnavailable']])('explains a refusal with status %i', async (status, message) => {
  request.mockRejectedValue(new HTTPError('refused', status));
  const refusal = getProjectMetadata('123');
  await expect(refusal).rejects.toBeInstanceOf(UserError);
  await expect(refusal).rejects.toThrow(message);
});

test('passes a network failure on', async () => {
  const failure = new UnknownNetworkError('https://relay.mistwarp.org');
  request.mockRejectedValue(failure);
  await expect(getProjectMetadata('123')).rejects.toBe(failure);
});
