/**
 * Block Puzzle Piece Shapes
 * Each shape is a 2D array where 1 = filled, 0 = empty
 */

export interface Shape {
  grid: number[][]
  color: number
}

// Colors for pieces
const COLORS = {
  cyan: 0x00d4ff,
  yellow: 0xffd700,
  purple: 0x9b59b6,
  green: 0x2ecc71,
  red: 0xe74c3c,
  blue: 0x3498db,
  orange: 0xe67e22,
  pink: 0xff6b9d,
}

export const SHAPES: Shape[] = [
  // Single block
  { grid: [[1]], color: COLORS.yellow },
  
  // 2x2 square
  { grid: [[1, 1], [1, 1]], color: COLORS.cyan },
  
  // 3x3 square
  { grid: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], color: COLORS.blue },
  
  // Horizontal lines
  { grid: [[1, 1]], color: COLORS.green },
  { grid: [[1, 1, 1]], color: COLORS.green },
  { grid: [[1, 1, 1, 1]], color: COLORS.green },
  { grid: [[1, 1, 1, 1, 1]], color: COLORS.green },
  
  // Vertical lines
  { grid: [[1], [1]], color: COLORS.purple },
  { grid: [[1], [1], [1]], color: COLORS.purple },
  { grid: [[1], [1], [1], [1]], color: COLORS.purple },
  { grid: [[1], [1], [1], [1], [1]], color: COLORS.purple },
  
  // L shapes
  { grid: [[1, 0], [1, 0], [1, 1]], color: COLORS.orange },
  { grid: [[0, 1], [0, 1], [1, 1]], color: COLORS.orange },
  { grid: [[1, 1], [1, 0], [1, 0]], color: COLORS.orange },
  { grid: [[1, 1], [0, 1], [0, 1]], color: COLORS.orange },
  
  // Small L shapes
  { grid: [[1, 0], [1, 1]], color: COLORS.red },
  { grid: [[0, 1], [1, 1]], color: COLORS.red },
  { grid: [[1, 1], [1, 0]], color: COLORS.red },
  { grid: [[1, 1], [0, 1]], color: COLORS.red },
  
  // T shapes
  { grid: [[1, 1, 1], [0, 1, 0]], color: COLORS.pink },
  { grid: [[0, 1, 0], [1, 1, 1]], color: COLORS.pink },
  { grid: [[1, 0], [1, 1], [1, 0]], color: COLORS.pink },
  { grid: [[0, 1], [1, 1], [0, 1]], color: COLORS.pink },
  
  // Z shapes
  { grid: [[1, 1, 0], [0, 1, 1]], color: COLORS.cyan },
  { grid: [[0, 1, 1], [1, 1, 0]], color: COLORS.cyan },
]

export function getRandomShape(): Shape {
  return SHAPES[Math.floor(Math.random() * SHAPES.length)]
}

export function getRandomShapes(count: number): Shape[] {
  const shapes: Shape[] = []
  for (let i = 0; i < count; i++) {
    shapes.push(getRandomShape())
  }
  return shapes
}
