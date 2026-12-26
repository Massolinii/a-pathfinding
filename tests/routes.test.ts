import { expect, it } from "vitest";
import { AStar } from "../src/utils/AStar";
import type { Position } from "../src/types";

const start = { x: 0, y: 0 };
const goal = { x: 9, y: 9 };
function solve(walls: Set<string>, allowDiagonal = false) {
  return new AStar({ gridSize: 10, allowDiagonal, followerSpeed: 200, showGrid: true, theme: "modern" })
    .findPath(start, goal, walls);
}

it("keeps the cheaper route when a queued cell improves", () => {
  const walls = new Set("6,0 4,1 6,1 3,2 6,3 7,3 0,4 3,4 5,4 6,4 7,4 1,5 3,5 4,5 7,5 8,5 2,6 4,6 5,6 6,6 5,7 6,7 7,7 9,7 2,8 7,8 3,9 8,9".split(" "));
  expect(solve(walls)).toHaveLength(21); // Includes the starting cell.
});

// BFS with unit costs, Dijkstra with diagonals. Neither uses the app's heap.
function reference(walls: Set<string>, diagonal: boolean) {
  const queue = [{ ...start, cost: 0 }];
  const visited = new Set<string>();
  while (queue.length) {
    if (diagonal) queue.sort((a, b) => a.cost - b.cost);
    const { x, y, cost } = queue.shift()!;
    const key = [x, y].join(",");
    if (visited.has(key) || walls.has(key)) continue;
    if (x === goal.x && y === goal.y) return cost;
    visited.add(key);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if ((!dx && !dy) || (!diagonal && dx * dy)) continue;
        if (x + dx < 0 || y + dy < 0 || x + dx >= 10 || y + dy >= 10) continue;
        queue.push({ x: x + dx, y: y + dy, cost: cost + Math.hypot(dx, dy) });
      }
    }
  }
  return Infinity;
}

function costOf(path: Position[], walls: Set<string>, diagonal: boolean) {
  if (!path.length) return Infinity;
  expect(path[0]).toEqual(start);
  expect(path.at(-1)).toEqual(goal);
  return path.slice(1).reduce((sum, { x, y }, i) => {
    const dx = Math.abs(path[i].x - x), dy = Math.abs(path[i].y - y);
    expect(diagonal ? Math.max(dx, dy) : dx + dy).toBe(1);
    expect(walls.has([x, y].join(","))).toBe(false);
    return sum + Math.hypot(dx, dy);
  }, 0);
}

it.each([false, true])("matches 100 seeded grids, diagonal = %s", diagonal => {
  let seed = 41;
  for (let n = 0; n < 100; n++) {
    const walls = new Set<string>();
    for (let i = 1; i < 99; i++) {
      seed = seed * 16807 % 2147483647;
      if (seed % 4 === 0) walls.add([i % 10, Math.floor(i / 10)].join(","));
    }
    const expected = reference(walls, diagonal);
    const path = solve(walls, diagonal);
    if (expected === Infinity) expect(path).toEqual([]);
    else expect(costOf(path, walls, diagonal)).toBeCloseTo(expected, 8);
  }
});
