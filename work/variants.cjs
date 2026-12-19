// Build replacement boards independently so an unfinished 0.7 game can resume.
const fs=require('fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('web/'+f+'.js','utf8');
const {R,boards}=new Function(read('slide')+read('campaign')+';return {R:slideRules,boards:challenges}')();
const types=['thin','bomb','arrow','magnet','runner','frozen','mist'];
const lessons=[
 {start:[10],walls:[5],cell:12,goals:[4]},
 {start:[10],walls:[13],cell:12,goals:[14]},
 {start:[10],walls:[5,16],cell:12,turn:0,goals:[4]},
 {start:[10],walls:[],cell:7,goals:[9]},
 {start:[5],walls:[],cell:24,goals:[4]},
 {start:[15],walls:[],goals:[19]},
 {start:[0],walls:[],goals:[24]}
];
let seed=846;
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const squares=Array.from({length:25},(_,i)=>i);
function make(k){
 const kind=types[k%7],desired=5+Math.floor(k/32)+k%2*2;
 for(let tries=0;tries<20000;tries++){
  const free=squares.slice(),take=n=>Array.from({length:n},()=>free.splice(random(free.length),1)[0]);
  const count=desired<8?2:3;
  const p=k<7?{...lessons[k],kind}:{kind,start:take(count),walls:take(2+random(4)),goals:take(count)};
  if(k>=7&&k%7<5)p.cell=take(1)[0];
  if(k>=7&&kind==='arrow')p.turn=random(4);
  if(kind==='bomb'&&!R.terrain(p).blast)continue;
  const path=R.route(p,p.start,desired+3);
  if(!path||k>=7&&path.length<desired-Math.floor(tries/100))continue;
  if(!path.some(m=>m.event===kind&&(!['arrow','magnet'].includes(kind)||m.entry!==m.to)))continue;
  p.par=path.length;return p
 }
 throw Error(kind+k)
}
const file='web/variants.js';
if(!process.argv.includes('--check')){
 const more=Array.from({length:186},(_,i)=>make(i));
 fs.writeFileSync(file,'const originals=new Map();\n[\n'+more.map(p=>JSON.stringify(p)).join(',\n')+'\n].forEach((p,k)=>{const i=70+k*5;originals.set(i,challenges[i]);challenges[i]=p});\n')
}
new Function('challenges',read('variants'))(boards);
const unique=new Set();
let count=0,special=0;
for(const p of boards){
 const parts=[p.start,p.walls,p.goals,p.crates||[],p.gum||[],p.port||[],p.key==null?[]:[p.key,p.gate],p.cell==null?[]:[p.cell]];
 const all=parts.flat();
 assert(all.every(n=>n>=0&&n<25));assert.equal(new Set(all).size,all.length);
 unique.add(parts.map(a=>a.slice().sort((x,y)=>x-y).join(',')).join('/'));
 const path=R.route(p,p.start,p.par),t=R.terrain(p);
 assert.equal(path?.length,p.par);
 const state=p.start.slice();
 let flags=0;
 for(const m of path){
  assert(state.includes(m.from)&&!state.includes(m.to));
  const next=R.step(t,R.mask(state),flags,m.from,m.dir);
  assert.equal(next.to,m.to);
  flags=next.flags;state[state.indexOf(m.from)]=m.to;count++
 }
 if(p.kind){assert(path.some(m=>m.event===p.kind));special++}
 assert(R.ready(p,flags));assert.equal(R.mask(state),R.mask(R.goals(p,flags)))
}
assert.equal(unique.size,1000);assert.equal(special,186);
console.log(unique.size,'different puzzles solved, moves:',count,'new:',special);
