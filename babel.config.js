module.exports = {
  presets: [['@babel/preset-env', {targets: {node: 'current'}}]],
  overrides: [{test: /\.ts$/, plugins: ['@babel/plugin-transform-typescript']}]
};
