// Rebuild the campaign from the same seed, or check every shipped shortest path.
const fs=require('fs'),assert=require('node:assert/strict');
const script=fs.readFileSync('web/slide.js','utf8');
const {slideRules:R,challenges:original}=new Function(script+';return {slideRules,challenges}')();
let seed=71347;
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const squares=Array.from({length:25},(_,i)=>i);
const pick=(arr)=>arr.splice(random(arr.length),1)[0];
const lessons={
 31:{start:[10],walls:[],crates:[12],goals:[14],par:2},
 41:{start:[10],walls:[],gum:[12],goals:[2],par:2},
 51:{start:[0],walls:[],key:10,gate:12,goals:[14],par:2},
 61:{start:[0],walls:[],port:[2,16],goals:[19],par:2}
};
const patterns=['c','g','k','p','cg','cp','kg','kp','gp','kc','c','kg','cp','g','kp','cg','p','kc','gp','k'];
function make(level){
 if(lessons[level])return lessons[level];
 const row=(level-1)%10,world=Math.floor((level-1)/10);
 const kind=world<7?'cgkp'[world-3]:patterns[(world*7+Math.floor(row/3))%patterns.length];
 const difficulty=Math.min(5,Math.floor((level-31)/145));
 const target=(world<7?3:5)+difficulty+Math.floor(row*.81);
 for(let attempt=0;;attempt++){
  const free=squares.slice(),take=n=>Array.from({length:n},()=>pick(free));
  const size=Math.max(2,Math.min(4,Math.floor((target+random(4))/4)+1));
  const p={start:take(size),walls:take(1+random(4))};
  if(kind.includes('c'))p.crates=take(row>=5&&attempt<10?2:1);
  if(kind.includes('k'))[p.key,p.gate]=take(2);
  if(kind.includes('g'))p.gum=take(1+(row>=6?1:0));
  if(kind.includes('p'))p.port=take(2);
  // Search forward. Only select targets reached at their shortest distance and
  // with an optimal demonstration of each lesson. No markers beneath animals.
  const allowed=R.mask(free),t=R.terrain(p),initial=R.mask(p.start);
  const todo=[initial],seen=new Set(todo),positions=new Set(todo),effects=[0];
  const required=(p.crates?(1<<p.crates.length)-1:0)|(p.key!=null?8:0)|(p.gum?16:0)|(p.port?32:0);
  const want=Math.max(4,target-Math.floor(attempt/8));
  let head=0;
  for(let depth=1;depth<=want&&head<todo.length&&head<12000;depth++){
   const end=todo.length;
   for(;head<end;head++){
    const state=todo[head],bits=state&0x1ffffff;
    for(let rest=bits;rest;rest&=rest-1){
     const from=31-Math.clz32(rest&-rest);
     for(let dir=0;dir<4;dir++){
      const m=R.step(t,bits,state>>>25,from,dir);
      if(m.to===from)continue;
      const cells=bits^(1<<from)^(1<<m.to),next=cells|(m.flags<<25);
      if(seen.has(next))continue;
      const used=effects[head]|m.flags|(m.event==='gum'?16:m.event==='port'?32:0);
      if(depth===want&&!positions.has(cells)&&!(cells&~allowed)&&used===required){
       p.goals=squares.filter(i=>cells&(1<<i));p.par=depth;
       return p
      }
      seen.add(next);positions.add(cells);todo.push(next);effects.push(used)
     }
    }
   }
  }
 }
}
const file='web/campaign.js';
if(!process.argv.includes('--check')){
 const more=[];
 for(let level=31;level<=1000;level++){
  more.push(make(level));
  if(!(level%100))console.log('generated',level)
 }
 fs.writeFileSync(file,'challenges.push(\n'+more.map(p=>JSON.stringify(p)).join(',\n')+'\n);\n')
}
new Function('challenges',fs.readFileSync(file,'utf8'))(original);
assert.equal(original.length,1000);
const unique=new Set();
let count=0;
for(const p of original){
 const parts=[p.start,p.walls,p.goals,p.crates||[],p.gum||[],p.port||[],p.key==null?[]:[p.key,p.gate]];
 const all=parts.flat();
 assert(all.every(n=>n>=0&&n<25));assert.equal(new Set(all).size,all.length);
 const key=parts.map(list=>list.slice().sort((a,b)=>a-b).join(',')).join('/');
 assert(!unique.has(key));unique.add(key);
 const t=R.terrain(p),path=R.route(p,p.start,p.par),events=new Set();
 assert.equal(path?.length,p.par);
 let board=R.mask(p.start),flags=0;
 for(const m of path){
  assert(board&(1<<m.from));assert(!(board&(1<<m.to)));
  const move=R.step(t,board,flags,m.from,m.dir);
  assert.equal(move.to,m.to);flags=move.flags;
  events.add(move.event);
  board^=(1<<m.from)^(1<<move.to);count++
 }
 if(p.port)assert(events.has('port'));
 if(p.gum)assert(events.has('gum'));
 if(p.key!=null)assert(flags&8);
 if(p.crates)assert.equal(flags&7,(1<<p.crates.length)-1);
 assert.equal(board,R.mask(p.goals))
}
console.log(unique.size,'different puzzles solved, moves:',count);
