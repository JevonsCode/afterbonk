import { readFile } from 'node:fs/promises'
import { build } from 'esbuild'
await build({
  entryPoints: ['app.js'],
  outfile: 'play.js',
  target: 'es2022',
  bundle: true,
  format: 'esm',
  minify: true,
  legalComments: 'eof',
  banner: {
    js: '/*! Includes Rapier 0.19.3 (Apache-2.0). Adapted the bundled WASM initialization call to the object signature. See licenses/rapier.txt. */',
  },
  plugins: [
    {
      name: 'rapier-init-object',
      setup(ctx) {
        // The 0.19.3 compatibility wrapper still passes a bare ArrayBuffer.
        // Keep the embedded WASM untouched and use its current API for the web build.
        ctx.onLoad({ filter: /[\\/]rapier3d-compat[\\/]rapier\.mjs$/ }, async ({ path }) => {
          const src = await readFile(path, 'utf8')
          const contents = src.replace(
            /(yield \w+\()(\w+\.toByteArray\("AGFzbQ[A-Za-z0-9+/=]+"\)\.buffer)\)/,
            '$1{module_or_path:$2})',
          )
          return { contents, loader: 'js' }
        })
      },
    },
  ],
})
