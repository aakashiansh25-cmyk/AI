import {aStar} from '../algorithms/astar.js';import {cellKey,observe} from '../environment/gridWorld.js';
const fromKey=s=>s.split(',').map(Number);
/** Chooses targets using knowledge only; the hidden world is read solely by perceive(). */
export function choosePlan(kb,pos){const blocked=p=>kb.walls.has(cellKey(p))||kb.hazards.has(cellKey(p))||kb.possibleHazards.has(cellKey(p));const candidates=[];
 if(kb.treasure){const result=aStar(pos,kb.treasure,kb.size,blocked);if(result.path)return {target:kb.treasure,score:result.scores[cellKey(kb.treasure)],reason:'Treasure is known; taking the shortest safe route.',...result};}
 // Prefer nearest unvisited cell already proven safe, then frontier adjacent to visited safe ground.
 const targets=new Map();for(const id of kb.safe){const p=fromKey(id);if(!kb.visited.has(id)&&!blocked(p))targets.set(id,{p,kind:'safe'});}
 for(const id of kb.visited){const p=fromKey(id);for(let r=Math.max(0,p[0]-1);r<=Math.min(kb.size-1,p[0]+1);r++)for(let c=Math.max(0,p[1]-1);c<=Math.min(kb.size-1,p[1]+1);c++){const q=[r,c],qid=cellKey(q);if(Math.abs(r-p[0])+Math.abs(c-p[1])===1&&kb.safe.has(qid)&&!kb.visited.has(qid)&&!blocked(q))targets.set(qid,{p:q,kind:'frontier'});}}
 for(const {p,kind} of targets.values()){const result=aStar(pos,p,kb.size,blocked);if(result.path)candidates.push({...result,target:p,score:result.scores[cellKey(p)],kind});}
 candidates.sort((a,b)=>a.cost-b.cost || (a.kind==='safe'?-1:1));if(candidates.length){const x=candidates[0];return {...x,reason:x.kind==='frontier'?'Exploring the nearest reachable cell confirmed safe by observation or inference.':'Visiting a previously inferred safe cell.'};}
 return null;
}
export function perceive(world,pos){return observe(world,pos);}
