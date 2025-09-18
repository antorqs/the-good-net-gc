import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';

export default {
  input: 'good_place.js',
  output: {
    file: 'good_place.bundle.js',
    format: 'iife',
    name: 'GoodPlace',
  },
  plugins: [
    nodeResolve(),
    commonjs(),
  ],
};
