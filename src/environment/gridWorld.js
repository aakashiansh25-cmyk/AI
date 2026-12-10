const k=([r,c])=>`${r},${c}`;
export const adjacent=([r,c],n)=>[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&x>=0&&y<n&&x<n);
export function generateWorld(size=12,difficulty='Explorer',seed=Math.random()) {
  let state=Math.floor(seed*2147483646)+1; const rand=()=>{state=(state*16807)%2147483647;return (state-1)/2147483646;};
  const start=[0,0], walls=new Set(), hazards=new Set();
  // Keep a guaranteed safe route, while making the unexplored field feel much
  // denser. Hazard rate is applied to cells not selected as walls.
  const wallRate=difficulty==='Expert'?.28:difficulty==='Scout'?.16:.21, hazardRate=difficulty==='Expert'?.30:difficulty==='Scout'?.18:.24;
  // Reserve a two-cell-wide L-shaped corridor. The adjacent lane stays clear too,
  // so the agent can infer a safe route from breeze-free observations.
  const guaranteed=new Set(); for(let r=0;r<size;r++){guaranteed.add(k([r,0]));guaranteed.add(k([r,1]));} for(let c=0;c<size;c++){guaranteed.add(k([size-1,c]));guaranteed.add(k([size-2,c]));}
  // Place treasure well beyond the opening area so each run requires a longer
  // expedition through the safe corridor before the goal can be discovered.
  const treasureOptions=[...guaranteed].map(id=>id.split(',').map(Number)).filter(([r,c])=>r+c>=Math.ceil(size*1.25));
  const treasure=treasureOptions[Math.floor(rand()*treasureOptions.length)];
  for(let r=0;r<size;r++)for(let c=0;c<size;c++){const p=[r,c],pk=k(p);if(guaranteed.has(pk)||pk===k(start)||pk===k(treasure))continue;if(rand()<wallRate)walls.add(pk);else if(rand()<hazardRate)hazards.add(pk);}
  // A clue is produced by any traversable cell adjacent to a hazard.
  return {size,start,treasure,walls,hazards,seed};
}
export function observe(world,pos){const id=k(pos);return {wall:world.walls.has(id),hazard:world.hazards.has(id),treasure:id===k(world.treasure),breeze:adjacent(pos,world.size).some(p=>world.hazards.has(k(p)))};}
export const cellKey=k;

/** Generate a genuinely distinct replay map: the treasure, wall layout, and hazard layout all change. */
export function generateFreshWorld(size,difficulty,currentWorld,random=Math.random){
  let seed=random();let candidate;
  const sameSet=(a,b)=>a.size===b.size&&[...a].every(id=>b.has(id));
  for(let attempt=0;attempt<128;attempt++){
    candidate=generateWorld(size,difficulty,seed);
    if(!currentWorld||(cellKey(candidate.treasure)!==cellKey(currentWorld.treasure)&&!sameSet(candidate.walls,currentWorld.walls)&&!sameSet(candidate.hazards,currentWorld.hazards)))return candidate;
    seed=(seed+0.6180339887498949)%1;
  }
  return candidate;
}
