import { buildSync } from 'esbuild';
import { fileURLToPath } from 'node:url';
// Resolve the actual generated ES modules (including shared chunks) for jsdom.
export function pageBundle(page) {
  return buildSync({entryPoints:[fileURLToPath(new URL(`../../static/dist/${page}/${page}.js`,import.meta.url))],bundle:true,format:'iife',write:false}).outputFiles[0].text;
}

// React schedules its initial effects asynchronously. A busy browser runner
// can take longer than one frame to commit the first interactive view.
export async function waitForMount(ready) {
  const until = Date.now() + 3000;
  while (!ready()) {
    if (Date.now() >= until) throw new Error('Page did not finish mounting');
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}
