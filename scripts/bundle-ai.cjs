// Compatibility for the existing build check. Only the 410 handler is bundled.
const path = require('node:path');
const outfile = process.argv[2];
if (!outfile) throw Error('Pass an output file path.');
require('esbuild').buildSync({
  entryPoints:[path.resolve(__dirname,'../supabase/functions/nexus-ai-research/index.ts')],
  bundle:true, format:'esm', platform:'node', target:'es2022', outfile,
});
