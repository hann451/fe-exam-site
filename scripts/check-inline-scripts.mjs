// Inline <script> blocks in HTML must parse. Guards against a literal
// "</script>" inside question text closing the block early (2026-12-29 bug).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
let files = [];
(function walk(d){ for (const e of readdirSync(d)) { const p = join(d, e);
  if (statSync(p).isDirectory()) { if (e !== 'node_modules') walk(p); }
  else if (p.endsWith('.html')) files.push(p); } })('.');
let errors = 0, blocks = 0;
for (const f of files) {
  const h = readFileSync(f, 'utf8');
  for (const m of h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks++;
    try { new Function(m[1].replace(/^\s*import[\s\S]*?;$/gm,'').replace(/^\s*export\s+/gm,'')); }
    catch (e) { errors++; console.error(`${f}: inline script parse error: ${e.message}`); }
  }
}
console.log(`check-inline-scripts: ${files.length} html, ${blocks} inline blocks, ${errors} errors`);
process.exit(errors ? 1 : 0);
