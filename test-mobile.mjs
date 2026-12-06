// Execute the compiler's JavaScript in a small adapter for the five KeymanWeb
// callbacks it uses. This checks rule dispatch, not the Android IME or renderer.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read = name=>readFileSync(new URL(name,import.meta.url),'utf8');
let keyboard;
const api={
  KR(value){keyboard=value;},
  KKM([key,mods],mask,code){
    if((mask&256)!==0) return false; // caps lock off
    return key===code && (mask&0xff)===mods;
  },
  KFCM(n,text,pattern){
    if(text.length<n) return false;
    return pattern.every((part,i)=>text[text.length-n+i]===(typeof part==='string'?part:part.d));
  },
  KDC(n,text){if(n>0) text.splice(-n);},
  KO(n,text,s){assert.equal(n,-1);text.push(...s);},
  KDO(n,text,id){assert.equal(n,-1);text.push(id);},
};
vm.runInNewContext(read('hermes_polytonic.js'),{keyman:{version:'18'},KeymanWeb:api});
function run(initial,events) {
  const text=[...initial];
  for(const event of events) assert.ok(keyboard.gs(text,event),'Unhandled test event '+event);
  return text.filter(v=>typeof v==='string').join('');
}
const cases=JSON.parse(read('cases.json'));
for(const c of cases) assert.equal(run(c.initial,c.events),c.expected,c.keys);
const samples={ACUTE:['α','ά'],TONOS:['α','ά'],GRAVE:['α','ὰ'],CIRC:['α','ᾶ'],
  SMOOTH:['ρ','ῤ'],ROUGH:['ρ','ῥ'],DIA:['ι','ϊ'],SUB:['α','ᾳ'],MACRON:['υ','ῡ'],BREVE:['υ','ῠ']};
let touch=0;
const dictionary=keyboard.KVKD.split(' ');
for(const layout of Object.values(keyboard.KVKL)) for(const layer of layout.layer) {
  const keys=layer.row.flatMap(row=>row.key);
  for(const [name,[before,after]] of Object.entries(samples)) {
    const id='T_'+name;
    assert.equal(keys.filter(k=>k.id===id && k.layer==='default').length,1,id);
    const i=dictionary.indexOf(id);
    assert.ok(i>=0);
    assert.equal(run(before,[[256+i,0]]),after);
    touch++;
  }
}
console.log(cases.length+' compiled JavaScript sequences and '+touch+' touch-key mappings passed.');
