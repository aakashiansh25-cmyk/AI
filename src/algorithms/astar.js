/** Four-neighbour A* with Manhattan distance. Costs are 1 per move. */
const key = ([r,c]) => `${r},${c}`;
const same = (a,b) => a[0]===b[0] && a[1]===b[1];
export const manhattan = (a,b) => Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const neighbours = ([r,c], size) => [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&x>=0&&y<size&&x<size);
/** Returns path including start and goal, plus explored g/h/f values; null path means unreachable. */
export function aStar(start, goal, size, isBlocked) {
  const open = new Map([[key(start), {pos:start,g:0,h:manhattan(start,goal)}]]), cameFrom = new Map(), gScore = new Map([[key(start),0]]), closed = new Set(), scores = {};
  while(open.size) {
    let currentKey, current;
    for(const [k,node] of open) if(!current || node.g+node.h < current.g+current.h || (node.g+node.h===current.g+current.h&&node.h<current.h)){current=node;currentKey=k;}
    open.delete(currentKey); closed.add(currentKey); scores[currentKey]={g:current.g,h:current.h,f:current.g+current.h};
    if(same(current.pos,goal)){const path=[current.pos];let k=currentKey;while(cameFrom.has(k)){k=cameFrom.get(k);path.unshift(k.split(',').map(Number));}return {path,cost:current.g,scores,expanded:closed.size};}
    for(const next of neighbours(current.pos,size)) {const nk=key(next);if(closed.has(nk)||isBlocked(next))continue;const tentative=current.g+1;if(tentative<(gScore.get(nk)??Infinity)){cameFrom.set(nk,currentKey);gScore.set(nk,tentative);open.set(nk,{pos:next,g:tentative,h:manhattan(next,goal)});}}
  }
  return {path:null,cost:Infinity,scores,expanded:closed.size};
}
