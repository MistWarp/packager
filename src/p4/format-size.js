const formatSize = (bytes) => (bytes < 100000 ?
  `${Math.max(1, Math.round(bytes / 1000))} KB` :
  `${(bytes / 1000 / 1000).toFixed(1)} MB`);

export default formatSize;
