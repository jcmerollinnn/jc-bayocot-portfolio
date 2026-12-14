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
