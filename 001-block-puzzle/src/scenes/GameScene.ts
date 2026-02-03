import Phaser from 'phaser'
import { remix } from '../remix-sdk'
import { Shape, getRandomShapes } from '../shapes'

const GRID_SIZE = 8
const CELL_SIZE = 70
const GRID_PADDING = 40
const PIECE_AREA_Y = 950

export class GameScene extends Phaser.Scene {
  private grid: (number | null)[][] = []
  private gridGraphics!: Phaser.GameObjects.Graphics
  private pieces: PieceGroup[] = []
  private score = 0
  private highScore = 0
  private scoreText!: Phaser.GameObjects.Text
  private highScoreText!: Phaser.GameObjects.Text
  private gameOverContainer!: Phaser.GameObjects.Container
  private isGameOver = false
  private gridOriginX = 0
  private gridOriginY = 0

  constructor() {
    super({ key: 'GameScene' })
  }

  create(): void {
    // Load high score
    const saved = remix.loadGameState()
    if (saved?.highScore) this.highScore = saved.highScore as number

    // Calculate grid position (centered)
    this.gridOriginX = (720 - GRID_SIZE * CELL_SIZE) / 2
    this.gridOriginY = GRID_PADDING + 120

    // Initialize empty grid
    this.initGrid()

    // Draw grid
    this.gridGraphics = this.add.graphics()
    this.drawGrid()

    // Score display
    this.scoreText = this.add.text(40, 40, 'Score: 0', {
      fontFamily: 'Arial',
      fontSize: '36px',
      color: '#ffffff',
    })

    this.highScoreText = this.add.text(720 - 40, 40, `Best: ${this.highScore}`, {
      fontFamily: 'Arial',
      fontSize: '28px',
      color: '#888888',
    }).setOrigin(1, 0)

    // Title
    this.add.text(360, 50, 'BLOCK PUZZLE', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#00d4ff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0)

    // Spawn initial pieces
    this.spawnPieces()

    // Create game over UI
    this.createGameOverUI()

    // Register Remix callbacks
    remix.onPlayAgain(() => this.restartGame())
  }

  private initGrid(): void {
    this.grid = []
    for (let row = 0; row < GRID_SIZE; row++) {
      this.grid[row] = []
      for (let col = 0; col < GRID_SIZE; col++) {
        this.grid[row][col] = null
      }
    }
  }

  private drawGrid(): void {
    this.gridGraphics.clear()

    // Grid background
    this.gridGraphics.fillStyle(0x1a1a3e, 1)
    this.gridGraphics.fillRect(
      this.gridOriginX - 5,
      this.gridOriginY - 5,
      GRID_SIZE * CELL_SIZE + 10,
      GRID_SIZE * CELL_SIZE + 10
    )

    // Draw cells
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const x = this.gridOriginX + col * CELL_SIZE
        const y = this.gridOriginY + row * CELL_SIZE

        if (this.grid[row][col] !== null) {
          // Filled cell
          this.gridGraphics.fillStyle(this.grid[row][col] as number, 1)
          this.gridGraphics.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4)
        } else {
          // Empty cell
          this.gridGraphics.fillStyle(0x252545, 1)
          this.gridGraphics.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4)
        }

        // Cell border
        this.gridGraphics.lineStyle(1, 0x3a3a5a, 0.5)
        this.gridGraphics.strokeRect(x, y, CELL_SIZE, CELL_SIZE)
      }
    }
  }

  private spawnPieces(): void {
    // Clear old pieces
    this.pieces.forEach(p => p.destroy())
    this.pieces = []

    // Get 3 random shapes
    const shapes = getRandomShapes(3)
    const spacing = 240

    shapes.forEach((shape, i) => {
      const x = 120 + i * spacing
      const piece = new PieceGroup(this, x, PIECE_AREA_Y, shape, (pg) => this.onPiecePlaced(pg))
      this.pieces.push(piece)
    })

    // Check if any piece can be placed
    if (!this.canAnyPieceFit()) {
      this.endGame()
    }
  }

  private onPiecePlaced(piece: PieceGroup): void {
    const gridPos = this.getGridPosition(piece.x, piece.y)
    
    if (this.canPlacePiece(piece.shape, gridPos.col, gridPos.row)) {
      // Place the piece
      this.placePiece(piece.shape, gridPos.col, gridPos.row)
      piece.destroy()
      this.pieces = this.pieces.filter(p => p !== piece)
      
      remix.haptic()
      
      // Check for cleared lines
      const cleared = this.clearLines()
      this.updateScore(piece.shape, cleared)
      
      // Redraw grid
      this.drawGrid()
      
      // Spawn new pieces if all placed
      if (this.pieces.length === 0) {
        this.spawnPieces()
      } else if (!this.canAnyPieceFit()) {
        this.endGame()
      }
    } else {
      // Return piece to original position
      piece.returnToOrigin()
    }
  }

  private getGridPosition(x: number, y: number): { row: number; col: number } {
    const col = Math.round((x - this.gridOriginX) / CELL_SIZE)
    const row = Math.round((y - this.gridOriginY) / CELL_SIZE)
    return { row, col }
  }

  private canPlacePiece(shape: Shape, startCol: number, startRow: number): boolean {
    for (let row = 0; row < shape.grid.length; row++) {
      for (let col = 0; col < shape.grid[row].length; col++) {
        if (shape.grid[row][col] === 1) {
          const gridRow = startRow + row
          const gridCol = startCol + col
          
          if (gridRow < 0 || gridRow >= GRID_SIZE || 
              gridCol < 0 || gridCol >= GRID_SIZE ||
              this.grid[gridRow][gridCol] !== null) {
            return false
          }
        }
      }
    }
    return true
  }

  private placePiece(shape: Shape, startCol: number, startRow: number): void {
    for (let row = 0; row < shape.grid.length; row++) {
      for (let col = 0; col < shape.grid[row].length; col++) {
        if (shape.grid[row][col] === 1) {
          this.grid[startRow + row][startCol + col] = shape.color
        }
      }
    }
  }

  private clearLines(): number {
    const rowsToClear: number[] = []
    const colsToClear: number[] = []

    // Check rows
    for (let row = 0; row < GRID_SIZE; row++) {
      if (this.grid[row].every(cell => cell !== null)) {
        rowsToClear.push(row)
      }
    }

    // Check columns
    for (let col = 0; col < GRID_SIZE; col++) {
      let full = true
      for (let row = 0; row < GRID_SIZE; row++) {
        if (this.grid[row][col] === null) {
          full = false
          break
        }
      }
      if (full) colsToClear.push(col)
    }

    // Clear rows
    rowsToClear.forEach(row => {
      for (let col = 0; col < GRID_SIZE; col++) {
        this.grid[row][col] = null
      }
    })

    // Clear columns
    colsToClear.forEach(col => {
      for (let row = 0; row < GRID_SIZE; row++) {
        this.grid[row][col] = null
      }
    })

    const totalCleared = rowsToClear.length + colsToClear.length
    if (totalCleared > 0) {
      remix.haptic()
    }

    return totalCleared
  }

  private updateScore(shape: Shape, linesCleared: number): void {
    // Points for placing piece (count cells)
    let blockCount = 0
    shape.grid.forEach(row => row.forEach(cell => { if (cell === 1) blockCount++ }))
    this.score += blockCount

    // Bonus for clearing lines
    if (linesCleared > 0) {
      const lineBonus = linesCleared * linesCleared * 10 * GRID_SIZE
      this.score += lineBonus
    }

    this.scoreText.setText(`Score: ${this.score}`)

    if (this.score > this.highScore) {
      this.highScore = this.score
      this.highScoreText.setText(`Best: ${this.highScore}`)
      remix.saveGameState({ highScore: this.highScore })
    }
  }

  private canAnyPieceFit(): boolean {
    for (const piece of this.pieces) {
      for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
          if (this.canPlacePiece(piece.shape, col, row)) {
            return true
          }
        }
      }
    }
    return false
  }

  private createGameOverUI(): void {
    this.gameOverContainer = this.add.container(360, 640)
    this.gameOverContainer.setVisible(false)

    const overlay = this.add.rectangle(0, 0, 720, 1280, 0x000000, 0.8)
    
    const gameOverText = this.add.text(0, -100, 'GAME OVER', {
      fontFamily: 'Arial',
      fontSize: '64px',
      color: '#ff4444',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    const finalScoreText = this.add.text(0, 0, 'Score: 0', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff',
    }).setOrigin(0.5)

    const tapText = this.add.text(0, 100, 'Tap to Play Again', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#00ff00',
    }).setOrigin(0.5)

    this.tweens.add({
      targets: tapText,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1,
    })

    this.gameOverContainer.add([overlay, gameOverText, finalScoreText, tapText])
    this.gameOverContainer.setDepth(100)

    // Store reference for updating
    this.gameOverContainer.setData('finalScoreText', finalScoreText)

    // Tap to restart
    overlay.setInteractive()
    overlay.on('pointerdown', () => {
      if (this.isGameOver) this.restartGame()
    })
  }

  private endGame(): void {
    this.isGameOver = true
    remix.gameOver(this.score)
    
    const finalScoreText = this.gameOverContainer.getData('finalScoreText') as Phaser.GameObjects.Text
    finalScoreText.setText(`Score: ${this.score}`)
    
    this.gameOverContainer.setVisible(true)
  }

  private restartGame(): void {
    this.score = 0
    this.isGameOver = false
    this.scoreText.setText('Score: 0')
    this.gameOverContainer.setVisible(false)
    
    this.initGrid()
    this.drawGrid()
    
    this.pieces.forEach(p => p.destroy())
    this.pieces = []
    this.spawnPieces()
  }
}

// Draggable piece group
class PieceGroup {
  private scene: Phaser.Scene
  private container: Phaser.GameObjects.Container
  private graphics: Phaser.GameObjects.Graphics
  public shape: Shape
  private originX: number
  private originY: number
  private onPlace: (piece: PieceGroup) => void
  private cellSize = 50

  get x(): number { return this.container.x }
  get y(): number { return this.container.y }

  constructor(scene: Phaser.Scene, x: number, y: number, shape: Shape, onPlace: (piece: PieceGroup) => void) {
    this.scene = scene
    this.shape = shape
    this.originX = x
    this.originY = y
    this.onPlace = onPlace

    this.container = scene.add.container(x, y)
    this.graphics = scene.add.graphics()
    this.container.add(this.graphics)

    this.draw()
    this.setupDrag()
  }

  private draw(): void {
    this.graphics.clear()
    
    const width = this.shape.grid[0].length * this.cellSize
    const height = this.shape.grid.length * this.cellSize
    const offsetX = -width / 2
    const offsetY = -height / 2

    for (let row = 0; row < this.shape.grid.length; row++) {
      for (let col = 0; col < this.shape.grid[row].length; col++) {
        if (this.shape.grid[row][col] === 1) {
          const cellX = offsetX + col * this.cellSize
          const cellY = offsetY + row * this.cellSize
          
          this.graphics.fillStyle(this.shape.color, 1)
          this.graphics.fillRect(cellX + 2, cellY + 2, this.cellSize - 4, this.cellSize - 4)
          
          this.graphics.lineStyle(2, 0xffffff, 0.3)
          this.graphics.strokeRect(cellX + 2, cellY + 2, this.cellSize - 4, this.cellSize - 4)
        }
      }
    }

    // Make interactive
    const hitArea = new Phaser.Geom.Rectangle(offsetX, offsetY, width, height)
    this.container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains)
  }

  private setupDrag(): void {
    this.scene.input.setDraggable(this.container)

    this.container.on('dragstart', () => {
      this.container.setScale(1.2)
      this.container.setDepth(10)
    })

    this.container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      this.container.x = dragX
      this.container.y = dragY - 100 // Offset so finger doesn't cover piece
    })

    this.container.on('dragend', () => {
      this.container.setScale(1)
      this.container.setDepth(0)
      this.onPlace(this)
    })
  }

  returnToOrigin(): void {
    this.scene.tweens.add({
      targets: this.container,
      x: this.originX,
      y: this.originY,
      duration: 200,
      ease: 'Back.easeOut',
    })
  }

  destroy(): void {
    this.container.destroy()
  }
}
