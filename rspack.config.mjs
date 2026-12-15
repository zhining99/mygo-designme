import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

export default {
  entry: path.join(root, 'src/main.tsx'),
  output: { path: path.join(root, 'dist'), filename: 'app.[contenthash:8].js', clean: true },
  resolve: { extensions: ['.tsx', '.ts', '.jsx', '.js'], conditionNames: ['browser', 'import', 'module', 'default'] },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            babelrc: false,
            configFile: false,
            presets: ['@babel/preset-typescript'],
            plugins: ['@solidjs/babel-plugin'],
          },
        },
      },
      { test: /\.css$/, type: 'css' },
      { test: /\.(ttf|woff2?)$/, type: 'asset/resource', generator: { filename: 'fonts/[name][ext]' } },
    ],
  },
  plugins: [new (await import('@rspack/core')).HtmlRspackPlugin({ template: path.join(root, 'index.html') })],
  devtool: false,
};
