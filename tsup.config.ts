import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      'person/index': 'src/person/index.ts',
      'place/index': 'src/place/index.ts',
      'morphology/index': 'src/morphology/index.ts',
      'template/index': 'src/template/index.ts',
      'preferences/index': 'src/preferences/index.ts'
    },
    format: ['esm', 'cjs'],
    dts: true,
    clean: false,
    sourcemap: true,
    treeshake: true,
    minify: false,
    splitting: false,
    outExtension({ format }) {
      return {
        js: format === 'esm' ? '.mjs' : '.cjs'
      };
    }
  },
  {
    entry: {
      index: 'src/index.ts'
    },
    format: ['iife'],
    globalName: 'taivuta',
    dts: false,
    clean: false,
    sourcemap: true,
    treeshake: true,
    minify: false,
    splitting: false,
    outExtension() {
      return {
        js: '.global.js'
      };
    }
  },
  {
    entry: {
      'preferences/index': 'src/preferences/index.ts'
    },
    format: ['iife'],
    globalName: 'taivutaPreferences',
    dts: false,
    clean: false,
    sourcemap: true,
    treeshake: true,
    minify: false,
    splitting: false,
    outExtension() {
      return {
        js: '.global.js'
      };
    }
  }
]);
