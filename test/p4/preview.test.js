/** @jest-environment jsdom */
import {getPreviewSource, PREVIEW_SANDBOX} from '../../src/p4/preview';

jest.mock('../../src/locales', () => ({_: {translate: (key) => key}}));

test('the previewed project cannot act as the site that shows it', () => {
  expect(PREVIEW_SANDBOX.split(' ')).toContain('allow-scripts');
  expect(PREVIEW_SANDBOX).not.toContain('allow-same-origin');
  expect(PREVIEW_SANDBOX).not.toContain('allow-top-navigation');
  const source = getPreviewSource();
  expect(source).toContain(`frame.setAttribute("sandbox", ${JSON.stringify(PREVIEW_SANDBOX)})`);
  expect(source).not.toContain('document.write');
});
