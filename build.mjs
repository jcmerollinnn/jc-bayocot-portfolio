import { build } from 'esbuild';

await build({
  absWorkingDir: import.meta.dirname,
  entryPoints: ['./src/main.jsx'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'assets/ui.js',
  define: { 'process.env.NODE_ENV': '"production"' },
  tsconfigRaw: { compilerOptions: { jsx: 'react-jsx' } },
});

await build({
  absWorkingDir: import.meta.dirname,
  entryPoints: ['./src/signal-scene.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'assets/signal-scene.js',
});
