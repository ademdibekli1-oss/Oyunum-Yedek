const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'js','strategy-systems.js'),'utf8');

test('strategy module remains syntactically valid after UI polish',()=>{
 assert.doesNotThrow(()=>new vm.Script(source,{filename:'strategy-systems.js'}));
});

test('UI polish is injected once without replacing classic navigation',()=>{
 assert.ok(source.includes("getElementById('bilad-ui-polish')"));
 assert.ok(source.includes("createElement('style')"));
 assert.ok(source.includes('nav button.active'));
 assert.ok(source.includes('nav button.active'));
 assert.ok(source.includes('@media(max-width:600px)'));
 assert.ok(source.includes('prefers-reduced-motion:reduce'));
});

test('strategy API still exports its existing mechanics',()=>{
 const api=require('../js/strategy-systems.js');
 for(const key of ['runProduction','advanceFacilities','calculatePolicy','researchStatus','resolveDiplomacy','calculateLogistics']){
  assert.equal(typeof api[key],'function',key+' export missing');
 }
});
