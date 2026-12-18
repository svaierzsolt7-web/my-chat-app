// Bundle the complete import graph, including the shared src/ai directory.
// npm specifiers are pinned in the Deno imports and mapped to installed packages.
const path = require('node:path');
const {buildSync} = require('esbuild');
const outfile = process.argv[2];
if (!outfile) throw Error('Pass an output file path.');
const deps = ['acorn@8.15.0','ipaddr.js@2.2.0','robots-parser@3.0.1','htmlparser2@10.0.0','http-parser-js@0.5.10'];
const alias = Object.fromEntries(deps.map(spec => ['npm:'+spec,require.resolve(spec.split('@')[0])]));
buildSync({
  entryPoints:[path.resolve(__dirname,'../supabase/functions/nexus-ai-research/index.ts')],
  alias, bundle:true, format:'esm', platform:'node', target:'es2022', outfile,
});
