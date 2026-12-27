// webpack 4 cannot parse import.meta or resolve node: imports. libopus-wasm has its WebAssembly inside the
// script, so in a browser it needs neither.
module.exports = function (source) {
  if (!source.includes('import.meta.url') || !source.includes('import("node:module")')) {
    throw new Error('libopus-wasm has changed, check that this loader is still needed');
  }
  return source
    .replace(/import\.meta\.url/g, 'location.href')
    .replace('import("node:module")', 'Promise.reject(new Error("Not in a browser"))');
};
