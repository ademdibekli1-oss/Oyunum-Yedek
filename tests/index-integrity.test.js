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

test('mobile navigation has a compact four-column layout and scrollable subnav',()=>{
 const css=html.slice(0,html.indexOf('</style>'));
 assert.ok(css.includes('@media (max-width:560px)'),'mobile breakpoint missing');
 assert.ok(css.includes('grid-template-columns:repeat(4,minmax(0,1fr))'),'four-column layout missing');
 assert.ok(css.includes('nav>.subnav{')&&css.includes('overflow-x:auto'),'scrollable subnav missing');
 assert.ok(css.includes('safe-area-inset-bottom'),'safe-area padding missing');
});
