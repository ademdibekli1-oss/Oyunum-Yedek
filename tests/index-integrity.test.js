const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');

function localScriptPaths(){
 return [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
  .map(m=>m[1].split('?')[0])
  .filter(src=>!/^https?:\/\//i.test(src));
}

test('all local scripts referenced by index.html exist',()=>{
 const paths=localScriptPaths();
 assert.ok(paths.length>=5,'Expected application modules to be loaded');
 for(const src of paths){
  const target=path.join(root,src.replace(/^\.\//,''));
  assert.ok(fs.existsSync(target),'Missing local script: '+src);
 }
});

test('application modules are precached by the service worker',()=>{
 const paths=localScriptPaths();
 const cacheList=(sw.match(/var FILES=\[(.*?)\];/s)||[])[1]||'';
 assert.ok(cacheList,'Service worker FILES list not found');
 for(const src of paths){
  assert.ok(cacheList.includes(src),'Service worker does not precache '+src);
 }
});

test('core browser modules load before the main inline application',()=>{
 const ordered=['takvim.js','harita.js','js/market-rules.js','js/economy-rules.js','js/factory-rules.js','js/city-sim.js','js/strategy-systems.js','js/npc-simulation.js'];
 let previous=-1;
 for(const name of ordered){
  const index=html.indexOf('src="'+name);
  assert.ok(index>previous,'Missing or out-of-order module: '+name);
  previous=index;
 }
 const inline=html.indexOf('<script>',previous);
 assert.ok(inline>previous,'Main inline application must follow its dependencies');
});

test('static HTML element IDs are unique',()=>{
 const shell=html.slice(0,html.indexOf('<script'));
 const ids=[...shell.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
 const seen=new Set(),duplicates=[];
 for(const id of ids){if(seen.has(id))duplicates.push(id);seen.add(id);}
 assert.deepEqual(duplicates,[],'Duplicate static element IDs: '+duplicates.join(', '));
});

test('classic Rival Regions-style navigation remains a wrapping flex menu',()=>{
 const css=html.slice(0,html.indexOf('</style>'));
 assert.ok(css.includes('nav{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}'),'classic wrapping navigation missing');
 assert.ok(!css.includes('grid-template-columns:repeat(4,minmax(0,1fr))'),'forced four-column grid must not be applied');
 assert.ok(css.includes('nav>button{min-width:0;flex:1 1 14%'),'responsive navigation buttons missing');
});

test('city screen uses branded hero, original vector emblem and compact mobile overview',()=>{
 assert.ok(html.includes('function cityGlyph(type)'),'custom city icon helper missing');
 assert.ok(html.includes('class="city-hero"'),'city hero missing');
 assert.ok(html.includes('class="city-overview"'),'city overview grid missing');
 assert.ok(html.includes('city-overview{grid-template-columns:repeat(2,minmax(0,1fr))}'),'mobile city grid missing');
});
