import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { AStar } from "../utils/AStar";
import type { Position, PathfindingConfig, GridState } from "../types";

export const usePathfinding = (config: PathfindingConfig) => {
  const [gridState, setGridState] = useState<GridState>({
    walls: new Set(),
    goal: { x: 15, y: 15 },
    follower: { x: 5, y: 5 },
    path: [],
  });

  const engine = useMemo(() => new AStar(config), [config]);
  const isDraggingRef = useRef(false);

  const findOpenGoal = useCallback(
    (goal: Position, walls: Set<string>): Position => {
      const goalKey = `${goal.x},${goal.y}`;

      if (!walls.has(goalKey)) {
        return goal;
      }

      const maxRadius = Math.min(config.gridSize, 10); // Limit search radius for performance

      for (let radius = 1; radius <= maxRadius; radius++) {
        for (let dx = -radius; dx <= radius; dx++) {
          for (let dy = -radius; dy <= radius; dy++) {
            // Only check positions on the perimeter of the current radius
            if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;

            const x = goal.x + dx;
            const y = goal.y + dy;

            if (
              x >= 0 &&
              x < config.gridSize &&
              y >= 0 &&
              y < config.gridSize
            ) {
              const key = `${x},${y}`;
              if (!walls.has(key)) {
                return { x, y };
              }
            }
          }
        }
      }

      return goal;
    },
    [config.gridSize]
  );

  const updateGoal = useCallback((goal: Position) => {
    setGridState(prev => prev.goal.x === goal.x && prev.goal.y === goal.y ? prev : { ...prev, goal });
  }, []);

  const createWall = useCallback((x: number, y: number) => {
    const key = `${x},${y}`;
    setGridState((prev) => {
      if (prev.walls.has(key)) return prev;
      const newWalls = new Set(prev.walls);
      newWalls.add(key);
      return { ...prev, walls: newWalls };
    });
  }, []);

  const removeWall = useCallback((x: number, y: number) => {
    const key = `${x},${y}`;
    setGridState((prev) => {
      if (!prev.walls.has(key)) return prev;
      const newWalls = new Set(prev.walls);
      newWalls.delete(key);
      return { ...prev, walls: newWalls };
    });
  }, []);

  const { goal, walls } = gridState;
  useEffect(() => {
    const limit = config.gridSize - 1;
    const clamp = ({ x, y }: Position) => ({ x: Math.min(x, limit), y: Math.min(y, limit) });
    setGridState(prev => ({
      ...prev, goal: clamp(prev.goal), follower: clamp(prev.follower), path: [],
    }));
  }, [config.gridSize]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setGridState(prev => {
        const target = findOpenGoal(prev.goal, prev.walls);
        return { ...prev, path: engine.findPath(prev.follower, target, prev.walls) };
      });
    }, isDraggingRef.current ? 100 : 30);
    return () => window.clearTimeout(timer);
  }, [engine, findOpenGoal, goal, walls]);

  // Consume the route between edits without restarting the movement clock.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setGridState(prev => {
        const next = prev.path[1];
        if (!next || prev.walls.has(`${next.x},${next.y}`)) return prev;
        return { ...prev, follower: next, path: prev.path.slice(1) };
      });
    }, config.followerSpeed);
    return () => window.clearInterval(timer);
  }, [config.followerSpeed]);

  const setDragging = useCallback((dragging: boolean) => {
    isDraggingRef.current = dragging;
  }, []);

  return {
    gridState,
    updateGoal,
    createWall,
    removeWall,
    setDragging,
  };
};
