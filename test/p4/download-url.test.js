/** @jest-environment jsdom */
import {createDownloadURL} from '../../src/p4/download-url';

test('opening a download link never shows the packaged project as a page of this site', () => {
  let type;
  URL.createObjectURL = (blob) => {
    type = blob.type;
    return 'blob:download';
  };
  expect(createDownloadURL(new Blob(['<script></script>'], {type: 'text/html'}))).toBe('blob:download');
  expect(type).toBe('application/octet-stream');
});
