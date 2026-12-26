import { BinaryHeap } from "./BinaryHeap.ts";
import type { Position, Node, PathfindingConfig } from "../types";

export class AStar {
  private config: PathfindingConfig;

  constructor(config: PathfindingConfig) {
    this.config = config;
  }

  findPath(start: Position, goal: Position, walls: Set<string>): Position[] {
    if (start.x === goal.x && start.y === goal.y) {
      return [start];
    }

    const goalKey = this.getKey(goal);
    if (walls.has(goalKey)) {
      return [];
    }

    const openSet = new BinaryHeap<Node>((a, b) => a.f - b.f);
    const best = new Map<string, number>();
    const h = this.heuristic(start, goal);
    openSet.push({ ...start, g: 0, f: h, parent: null });
    best.set(this.getKey(start), 0);

    while (!openSet.isEmpty()) {
      const current = openSet.pop()!;
      const key = this.getKey(current);
      // A cheaper route can supersede an entry already in the heap.
      if (current.g !== best.get(key)) continue;
      if (key === goalKey) return this.reconstructPath(current);

      for (const next of this.getNeighbors(current, walls)) {
        const nextKey = this.getKey(next);
        const diagonal = current.x !== next.x && current.y !== next.y;
        const g = current.g + (diagonal ? Math.SQRT2 : 1);
        if (g >= (best.get(nextKey) ?? Infinity)) continue;

        best.set(nextKey, g);
        openSet.push({ ...next, g, f: g + this.heuristic(next, goal), parent: current });
      }
    }
    return [];
  }

  private getNeighbors(node: Node, walls: Set<string>): Position[] {
    const neighbors: Position[] = [];
    const directions = this.config.allowDiagonal
      ? [
          { x: -1, y: -1 },
          { x: 0, y: -1 },
          { x: 1, y: -1 },
          { x: -1, y: 0 },
          { x: 1, y: 0 },
          { x: -1, y: 1 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
        ]
      : [
          { x: 0, y: -1 }, // Up
          { x: 1, y: 0 }, // Right
          { x: 0, y: 1 }, // Down
          { x: -1, y: 0 }, // Left
        ];

    for (const dir of directions) {
      const x = node.x + dir.x;
      const y = node.y + dir.y;

      if (
        x >= 0 &&
        x < this.config.gridSize &&
        y >= 0 &&
        y < this.config.gridSize
      ) {
        const key = this.getKey({ x, y });
        if (!walls.has(key)) {
          neighbors.push({ x, y });
        }
      }
    }

    return neighbors;
  }

  private heuristic(a: Position, b: Position): number {
    if (this.config.allowDiagonal) {
      // Euclidean distance
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      return Math.sqrt(dx * dx + dy * dy);
    } else {
      // Manhattan distance
      return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    }
  }

  private getKey(pos: Position): string {
    return `${pos.x},${pos.y}`;
  }

  private reconstructPath(node: Node): Position[] {
    const path: Position[] = [];
    let current: Node | null = node;

    while (current) {
      path.push({ x: current.x, y: current.y });
      current = current.parent;
    }

    return path.reverse();
  }
}
