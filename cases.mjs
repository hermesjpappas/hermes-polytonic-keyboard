import {writeFileSync} from 'node:fs';
const cases=[];
const add=(keys,expected,initial='')=>cases.push({keys,expected,initial});
add('E<rmh~w','Ἑρμῆς');
add("a'e",'άε'); add("'a","'α"); add(">a",">α"); add('ab<','αβ<');
add('a;','ά'); add("a'","ά"); add("a';","α"); add('a~^','α');
add("a>'+<","ᾅ"); add("a>'+<+","ἅ"); add("a>'+<'","ᾁ");
add("a'`","ὰ"); add("i:<'","ἵ"); add("i<:'","ΐ"); add('i/?','ῐ');
add('i~?','ῐ'); add('i?~','ῖ'); add('r<','ῥ'); add('R<','Ῥ'); add('R>','Ρ\u0313');
add('e~','ε~'); add('wqs','ς;σ'); add("a\\'","α'"); add('a\\\\','α\\');
add('a\\\b;','ά'); add('a\\b;','α\\β;'); add('A;','Ά'); add("'",'ἄ','α\u0313');
add("+",'ᾴ','ά'); add('wErTyUiOpAsDfGhJkLzXcVbNm','ςΕρΤυΘιΟπΑσΔφΓηΞκΛζΧψΩβΝμ');
const punctuation="'`~^><+:/?;";
for(const p of punctuation) {add('a\\'+p,'α'+p); add(p+'b',p+'β');}
function permutations(s) {
  if(!s.length) return [''];
  return [...s].flatMap((c,i)=>permutations(s.slice(0,i)+s.slice(i+1)).map(t=>c+t));
}
for(const [base,marks,result] of [
  ['a', ">'+/", 'ᾱ\u0313\u0301\u0345'],
  ['A',"<`+/",'Ᾱ\u0314\u0300\u0345'], ['v','<^+','ᾧ'],
  ['H',">~+",'ᾞ'], ['i',":'/",'ῑ\u0308\u0301'], ['Y',":;?",'Ῠ\u0308\u0301'],
]) for(const order of permutations(marks)) add(base+order,result.normalize('NFC'));
const keymap = {};
for(const c of 'abcdefghijklmnopqrstuvwxyz') {
  keymap[c]=[c.toUpperCase().charCodeAt(0),0]; keymap[c.toUpperCase()]=[keymap[c][0],16];
}
for(const [code,plain,shift] of [[222,"'",'"'],[192,'`','~'],[54,'6','^'],[190,'.','>'],[188,',','<'],[187,'=','+'],[186,';',':'],[191,'/','?'],[220,'\\','|'],[8,'\b',null]]) {
  keymap[plain]=[code,0]; if(shift) keymap[shift]=[code,16];
}
for(const c of cases)c.events=[...c.keys].map(k=>keymap[k]);
writeFileSync(new URL('cases.json',import.meta.url),JSON.stringify(cases,null,2));
