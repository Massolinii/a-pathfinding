import { useState, useRef, useCallback } from "react";
import type { PathfindingConfig } from "../types";

interface UseMouseInteractionProps {
  gridRef: React.RefObject<HTMLDivElement | null>;
  config: PathfindingConfig;
  onGoalUpdate: (goal: { x: number; y: number }) => void;
  onWallCreate: (x: number, y: number) => void;
  onWallRemove: (x: number, y: number) => void;
  onDragStateChange: (isDragging: boolean) => void;
}

export const useMouseInteraction = ({
  gridRef,
  config,
  onGoalUpdate,
  onWallCreate,
  onWallRemove,
  onDragStateChange,
}: UseMouseInteractionProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragType, setDragType] = useState<"create" | "remove">("create");
  const lastDragTimeRef = useRef<number>(0);
  const lastProcessedCellRef = useRef<string | null>(null);

  const getCellPosition = useCallback(
    (e: React.MouseEvent) => {
      if (!gridRef.current) return null;

      const rect = gridRef.current.getBoundingClientRect();
      const cellSize = rect.width / config.gridSize;
      const x = Math.floor((e.clientX - rect.left) / cellSize);
      const y = Math.floor((e.clientY - rect.top) / cellSize);

      if (x >= 0 && x < config.gridSize && y >= 0 && y < config.gridSize) {
        return { x, y };
      }
      return null;
    },
    [gridRef, config.gridSize]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const position = getCellPosition(e);
      if (position) {
        requestAnimationFrame(() => {
          onGoalUpdate(position);
        });
      }
    },
    [getCellPosition, onGoalUpdate]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const position = getCellPosition(e);
      if (position) {
        lastProcessedCellRef.current = null;

        if (e.button === 0) {
          setDragType("create");
          setIsDragging(true);
          onDragStateChange(true);
          onWallCreate(position.x, position.y);
        } else if (e.button === 2) {
          setDragType("remove");
          setIsDragging(true);
          onDragStateChange(true);
          onWallRemove(position.x, position.y);
        }
      }
    },
    [getCellPosition, onWallCreate, onWallRemove, onDragStateChange]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    onDragStateChange(false);
  }, [onDragStateChange]);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
    onDragStateChange(false);
  }, [onDragStateChange]);

  const handleMouseMoveDrag = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;

      const position = getCellPosition(e);
      if (!position) return;

      const cellKey = `${position.x},${position.y}`;

      if (lastProcessedCellRef.current === cellKey) return;

      const now = Date.now();
      if (now - lastDragTimeRef.current < 8) return;
      lastDragTimeRef.current = now;
      lastProcessedCellRef.current = cellKey;

      if (dragType === "create") {
        onWallCreate(position.x, position.y);
      } else if (dragType === "remove") {
        onWallRemove(position.x, position.y);
      }
    },
    [isDragging, getCellPosition, dragType, onWallCreate, onWallRemove]
  );

  return {
    isDragging,
    dragType,
    handleMouseMove,
    handleMouseDown,
    handleMouseUp,
    handleMouseLeave,
    handleMouseMoveDrag,
  };
};
