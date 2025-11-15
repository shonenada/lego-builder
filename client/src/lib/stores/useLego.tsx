import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface BrickSize {
  width: number;
  depth: number;
  name: string;
}

export interface PlacedBrick {
  id: string;
  position: [number, number, number];
  size: BrickSize;
  color: string;
}

export const BRICK_SIZES: BrickSize[] = [
  { width: 1, depth: 2, name: "1x2" },
  { width: 2, depth: 2, name: "2x2" },
  { width: 2, depth: 4, name: "2x4" },
  { width: 1, depth: 4, name: "1x4" },
  { width: 2, depth: 3, name: "2x3" },
];

export const LEGO_COLORS = [
  { name: "红色", value: "#D12D27" },
  { name: "蓝色", value: "#1E5AA8" },
  { name: "黄色", value: "#F7D117" },
  { name: "绿色", value: "#4B9F4A" },
  { name: "白色", value: "#F4F4F4" },
  { name: "黑色", value: "#1A1A1A" },
  { name: "橙色", value: "#FF8C1A" },
  { name: "紫色", value: "#A05EB5" },
];

interface LegoState {
  placedBricks: PlacedBrick[];
  selectedSize: BrickSize;
  selectedColor: string;
  previewPosition: [number, number, number] | null;
  history: PlacedBrick[][];
  historyIndex: number;
  
  // Actions
  addBrick: (brick: PlacedBrick) => void;
  removeBrick: (id: string) => void;
  clearAll: () => void;
  loadBricks: (bricks: PlacedBrick[]) => void;
  setSelectedSize: (size: BrickSize) => void;
  setSelectedColor: (color: string) => void;
  setPreviewPosition: (position: [number, number, number] | null) => void;
  canPlaceBrick: (position: [number, number, number], size: BrickSize) => boolean;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useLego = create<LegoState>()(
  subscribeWithSelector((set, get) => ({
    placedBricks: [],
    selectedSize: BRICK_SIZES[0],
    selectedColor: LEGO_COLORS[0].value,
    previewPosition: null,
    history: [[]],
    historyIndex: 0,
    
    addBrick: (brick) => {
      set((state) => {
        const newBricks = [...state.placedBricks, { ...brick }];
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(newBricks.map(b => ({ ...b })));
        
        return {
          placedBricks: newBricks,
          history: newHistory,
          historyIndex: newHistory.length - 1
        };
      });
    },
    
    removeBrick: (id) => {
      set((state) => {
        const newBricks = state.placedBricks.filter(b => b.id !== id);
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(newBricks.map(b => ({ ...b })));
        
        return {
          placedBricks: newBricks,
          history: newHistory,
          historyIndex: newHistory.length - 1
        };
      });
    },
    
    clearAll: () => {
      set((state) => {
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push([]);
        
        return {
          placedBricks: [],
          history: newHistory,
          historyIndex: newHistory.length - 1
        };
      });
    },
    
    loadBricks: (bricks) => {
      set((state) => {
        const loadedBricks = bricks.map(b => ({ ...b }));
        const newHistory = [[...loadedBricks]];
        
        return {
          placedBricks: loadedBricks,
          history: newHistory,
          historyIndex: 0
        };
      });
    },
    
    setSelectedSize: (size) => {
      set({ selectedSize: size });
    },
    
    setSelectedColor: (color) => {
      set({ selectedColor: color });
    },
    
    setPreviewPosition: (position) => {
      set({ previewPosition: position });
    },
    
    // Check if a brick can be placed at the given position
    canPlaceBrick: (position, size) => {
      const { placedBricks } = get();
      const unitSize = 0.8;
      const brickHeight = 0.96;
      
      // Get the bounds of the new brick
      const newMinX = position[0] - (size.width * unitSize) / 2;
      const newMaxX = position[0] + (size.width * unitSize) / 2;
      const newMinZ = position[2] - (size.depth * unitSize) / 2;
      const newMaxZ = position[2] + (size.depth * unitSize) / 2;
      const newCenterY = position[1];
      
      // Check for collisions with existing bricks at the SAME HEIGHT LEVEL
      for (const brick of placedBricks) {
        const existingMinX = brick.position[0] - (brick.size.width * unitSize) / 2;
        const existingMaxX = brick.position[0] + (brick.size.width * unitSize) / 2;
        const existingMinZ = brick.position[2] - (brick.size.depth * unitSize) / 2;
        const existingMaxZ = brick.position[2] + (brick.size.depth * unitSize) / 2;
        const existingCenterY = brick.position[1];
        
        // Check if bricks are at approximately the same height
        // Allow tolerance of 0.1 units for floating point comparison
        const sameLevel = Math.abs(newCenterY - existingCenterY) < 0.1;
        
        if (sameLevel) {
          // Only check X/Z collision if they're at the same height level
          const collisionX = newMinX < existingMaxX && newMaxX > existingMinX;
          const collisionZ = newMinZ < existingMaxZ && newMaxZ > existingMinZ;
          
          if (collisionX && collisionZ) {
            return false; // Collision detected at same level
          }
        }
      }
      
      return true; // No collision
    },
    
    undo: () => {
      set((state) => {
        if (state.historyIndex > 0) {
          const newIndex = state.historyIndex - 1;
          return {
            placedBricks: state.history[newIndex].map(b => ({ ...b })),
            historyIndex: newIndex
          };
        }
        return {};
      });
    },
    
    redo: () => {
      set((state) => {
        if (state.historyIndex < state.history.length - 1) {
          const newIndex = state.historyIndex + 1;
          return {
            placedBricks: state.history[newIndex].map(b => ({ ...b })),
            historyIndex: newIndex
          };
        }
        return {};
      });
    },
    
    canUndo: () => {
      const { historyIndex } = get();
      return historyIndex > 0;
    },
    
    canRedo: () => {
      const { historyIndex, history } = get();
      return historyIndex < history.length - 1;
    }
  }))
);
