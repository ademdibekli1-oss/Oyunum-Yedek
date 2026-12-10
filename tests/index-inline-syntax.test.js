const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

test('index inline application script parses before deployment',()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());
 assert.ok(scripts.length,'No inline application script found');
 for(let i=0;i<scripts.length;i++){
  assert.doesNotThrow(()=>new vm.Script(scripts[i],{filename:'index.html:inline-script-'+i}), 'Inline script '+i+' contains a syntax error');
 }
});
