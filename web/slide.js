'use strict';
// Each cell is one bit. Ice stops on the last free square, never on a chosen square.
const slideRules=(()=>{
 const dirs=[-5,1,5,-1];
 const lines=Array.from({length:25},(_,i)=>dirs.map(d=>{
  const line=[];
  for(let p=i+d;p>=0&&p<25;p+=d){
   if(Math.abs(d)===1&&Math.floor(p/5)!==Math.floor(i/5))break;
   line.push(p)
  }
  return line
 }));
 function mask(items){return items.reduce((bits,i)=>bits|(1<<i),0)}
 // Low 25 bits are occupied squares. High bits record broken crates and the key.
 const boardMask=(1<<25)-1;
 function terrain(p){
  const crates=Array(25).fill(0);
  (p.crates||[]).forEach((i,j)=>crates[i]=1<<j);
  const {kind,cell,turn,fixed}=p;
  const near=lines.map(l=>l.some(ray=>ray[0]===cell));
  const blast=mask(p.walls.filter(i=>near[i]));
  return {kind,cell,turn,fixed,near,blast,goal:p.goals?.[0],crates,walls:mask(p.walls),gum:mask(p.gum||[]),port:p.port||[],key:p.key,gate:p.gate}
 }
 function step(t,bits,flags,from,dir){
  let to=from,entry=from,event='';
  let solid=bits|t.walls;
  if(t.kind==='bomb'&&(flags&1))solid&=~t.blast;
  if(t.kind==='thin'&&(flags&1))solid|=1<<t.cell;
  for(const q of lines[from][dir]){
   if((solid>>>q)&1||q===t.gate&&!(flags&8))break;
   to=entry=q;
   if(q===t.cell){
    if(t.kind==='thin'&&!(flags&1)){event='thin';flags|=1}
    if(t.kind==='bomb'&&!(flags&1)){flags|=1;event='bomb';break}
    if(t.kind==='arrow'){
     for(const next of lines[q][t.turn]){
      if((solid>>>next)&1)break;
      to=next
     }
     event='arrow';break
    }
   }
   if(t.kind==='magnet'&&t.near[q]&&!(solid&(1<<t.cell))){
    to=t.cell;event='magnet';break
   }
   if(t.crates[q]&&!(flags&t.crates[q])){flags|=t.crates[q];event='crate';break}
   if(q===t.key&&!(flags&8)){flags|=8;event='key';break}
   if((t.gum>>>q)&1){event='gum';break}
   if(q===t.port[0]||q===t.port[1]){
    const exit=t.port[q===t.port[0]?1:0];
    if(!((bits>>>exit)&1)){to=exit;event='port'}
    break
   }
  }
  if(from!==to){
   if(t.kind==='runner'&&!t.fixed){
    const after=bits^(1<<from)^(1<<to);
    if(!(after&((1<<t.cell)|(1<<t.goal)))){flags^=1;event='runner'}
   }
   if(t.kind==='frozen'){
    if(from===t.goal)flags|=2;
    if(to===t.goal&&!(flags&1)){flags|=1;event='frozen'}
   }
   if(t.kind==='mist'&&!(flags&1)){flags|=1;event='mist'}
  }
  return {from,to,entry,dir,flags,event}
 }
 function goals(p,flags){
  return p.kind==='runner'&&(flags&1)?[p.cell,...p.goals.slice(1)]:p.goals
 }
 function ready(p,flags){
  return p.kind!=='frozen'||!!(flags&2)
 }
 function route(p,blocks,limit,initial=0){
  const t=terrain(p),bits=mask(blocks);
  const target=[mask(p.goals),mask(goals(p,1))];
  if(bits===target[initial&1]&&ready(p,initial))return [];
  const first=bits|(initial<<25);
  const queue=[first],seen=new Set(queue),parents=[null];
  let head=0;
  for(let depth=0;depth<limit&&head<queue.length;depth++){
   const end=queue.length;
   for(;head<end;head++){
    const s=queue[head],board=s&boardMask;
    for(let rest=board;rest;rest&=rest-1){
     const from=31-Math.clz32(rest&-rest);
     for(let dir=0;dir<4;dir++){
      const move=step(t,board,s>>>25,from,dir);
      if(move.to===from)continue;
      const after=board^(1<<from)^(1<<move.to),next=after|(move.flags<<25);
      if(seen.has(next))continue;
      move.parent=head;
      if(after===target[move.flags&1]&&ready(p,move.flags)){
       const result=[];
       for(let m=move;m;m=parents[m.parent])result.push(m);
       return result.reverse()
      }
      seen.add(next);queue.push(next);parents.push(move)
     }
    }
   }
  }
  return null
 }
 return {mask,terrain,step,route,goals,ready}
})();
const legacyOrder=[10,12,14,16,17,19,21,22,23,24,25,26,27,28,29];
const challenges=[
 {"start":[10],"walls":[],"goals":[14],"par":1},
 {"start":[6],"walls":[],"goals":[24],"par":2},
 {"start":[5,19],"walls":[8,16],"goals":[7,17],"par":2},
 {"start":[5,19],"walls":[13,20,6],"goals":[3,4],"par":3},
 {"start":[6,3],"walls":[19],"goals":[23,2],"par":3},
 {"start":[17,0],"walls":[24,3,16],"goals":[23,21],"par":4},
 {"start":[15,16],"walls":[0,19],"goals":[23,3],"par":4},
 {"start":[18,12],"walls":[11,22],"goals":[14,9],"par":4},
 {"start":[23,13,14],"walls":[10],"goals":[21,11,15],"par":5},
 {"start":[11,2,22],"walls":[24,18,9],"goals":[0,19,17],"par":5},
 {"start":[5,18,20],"walls":[6,11,19,24],"goals":[10,15,16],"par":5},
 {"start":[12,23,5],"walls":[19,4],"goals":[15,8,9],"par":6},
 {"start":[18,19,23],"walls":[0,10,14],"goals":[1,16,17],"par":6},
 {"start":[21,5,24],"walls":[12,16,22],"goals":[0,19,4],"par":7},
 {"start":[0,8,17],"walls":[1,11,12],"goals":[4,6,15],"par":7},
 {"start":[15,9,8],"walls":[5,23],"goals":[18,11,0],"par":8},
 {"start":[0,8,22],"walls":[1,7,11,16],"goals":[15,18,20],"par":8},
 {"start":[2,7,21],"walls":[11,22],"goals":[12,16,18],"par":9},
 {"start":[20,8,6,0],"walls":[13,21],"goals":[2,10,12,7],"par":9},
 {"start":[5,12,13,24],"walls":[20,21],"goals":[6,9,18,22],"par":9},
 {"start":[14,1,9,24],"walls":[16],"goals":[12,15,3,2],"par":10},
 {"start":[10,18,19,24],"walls":[6,11,21],"goals":[7,8,9,12],"par":10},
 {"start":[0,2,3,23],"walls":[12,19],"goals":[1,8,16,18],"par":11},
 {"start":[3,9,15,24],"walls":[14,20],"goals":[11,13,17,19],"par":12},
 {"start":[10,12,15,16],"walls":[1,4,5,14],"goals":[7,9,11,17],"par":13},
 {"start":[0,3,4,6,15],"walls":[18,24],"goals":[1,2,8,12,16],"par":13},
 {"start":[9,15,19,23,24],"walls":[10,18],"goals":[8,12,14,16,17],"par":14},
 {"start":[0,8,14,15,24],"walls":[3,4],"goals":[7,11,17,19,21],"par":15},
 {"start":[6,14,19,9,2],"walls":[12,1,24,8,10],"goals":[0,5,11,16,21],"par":16},
 {"start":[20,12,14,9,0],"walls":[22,16,3,7,5],"goals":[2,6,8,15,18],"par":18}
];
