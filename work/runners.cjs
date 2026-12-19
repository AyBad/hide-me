const fs=require('node:fs'),assert=require('node:assert/strict');
const load=f=>fs.readFileSync('web/'+f+'.js','utf8');
const {R,boards}=new Function(load('slide')+load('campaign')+load('variants')+';return {R:slideRules,boards:challenges}')();
let seed=93235;
const random=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n);
function generate(i){
 for(let trial=0;trial<10000;trial++){
  const free=Array.from({length:25},(_,k)=>k),take=n=>Array.from({length:n},()=>free.splice(random(free.length),1)[0]);
  const size=i<400?2:3,goal=5+Math.floor(i/175);
  const p={start:take(size),walls:take(2+random(4)),goals:take(size),kind:'runner',cell:take(1)[0]};
  const path=R.route(p,p.start,goal+3);
  if(!path||path.length<goal||!path.some(m=>m.event==='runner'))continue;
  if(R.route({...p,fixed:true},p.start,path.length-1))return {...p,par:path.length}
 }
 throw Error(i)
}
if(!process.argv.includes('--check')){
 const more=Array.from({length:45},(_,k)=>generate(112+k*20));
 fs.writeFileSync('web/runners.js','const priorBoards=new Map();\n[\n'+more.map(p=>JSON.stringify(p)).join(',\n')+'\n].forEach((p,k)=>{const i=112+k*20;priorBoards.set(i,challenges[i]);challenges[i]=p});\n')
}
new Function('challenges',load('runners'))(boards);
const unique=new Set();
let count=0,runners=0;
for(const [i,p] of boards.entries()){
 const path=R.route(p,p.start,p.par),t=R.terrain(p),state=p.start.slice();
 const key=[p.start,p.walls,p.goals,p.crates||[],p.gum||[],p.port||[],[p.key,p.gate,p.cell]].map(a=>a.slice().sort((x,y)=>x-y).join(',')).join('/');
 assert(!unique.has(key));unique.add(key);
 assert.equal(path.length,p.par);
 if(p.kind==='runner')runners++;
 if(i>=112&&(i-112)%20===0)assert(R.route({...p,fixed:true},state,p.par-1));
 let flags=0;
 for(const m of path){
  assert(state.includes(m.from)&&!state.includes(m.to));
  const move=R.step(t,R.mask(state),flags,m.from,m.dir);
  assert.equal(move.to,m.to);flags=move.flags;state[state.indexOf(m.from)]=m.to;count++
 }
 assert(R.ready(p,flags));assert.equal(R.mask(state),R.mask(R.goals(p,flags)))
}
assert.equal(unique.size,1000);assert.equal(runners,71);
console.log(unique.size,'puzzles solved, moves:',count,'mobile:',runners)
