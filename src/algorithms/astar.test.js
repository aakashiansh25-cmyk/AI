import test from 'node:test';import assert from 'node:assert/strict';import {aStar,manhattan} from './astar.js';
test('A* finds a shortest path and reports Manhattan values',()=>{const result=aStar([0,0],[2,2],3,()=>false);assert.equal(result.cost,4);assert.deepEqual(result.path[0],[0,0]);assert.deepEqual(result.path.at(-1),[2,2]);assert.equal(manhattan([0,0],[2,2]),4);});
test('A* routes around blocked cells',()=>{const result=aStar([0,0],[0,2],3,([r,c])=>r===0&&c===1);assert.ok(result.path);assert.equal(result.cost,4);assert.ok(result.path.every(([r,c])=>!(r===0&&c===1)));});
test('A* reports an unreachable target',()=>{const result=aStar([0,0],[2,2],3,([r,c])=>r===1||c===1);assert.equal(result.path,null);});
