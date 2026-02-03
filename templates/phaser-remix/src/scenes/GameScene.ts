import Phaser from 'phaser'
import { remix } from '../main'

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private enemies!: Phaser.Physics.Arcade.Group
  private collectibles!: Phaser.Physics.Arcade.Group
  
  private score = 0
  private isGameOver = false
  private targetX = 0
  private targetY = 0

  constructor() {
    super({ key: 'GameScene' })
  }

  create(): void {
    this.score = 0
    this.isGameOver = false

    // Create player at center bottom
    const centerX = this.cameras.main.width / 2
    const bottomY = this.cameras.main.height - 100
    
    this.player = this.physics.add.sprite(centerX, bottomY, 'player')
    this.player.setCollideWorldBounds(true)
    this.targetX = centerX
    this.targetY = bottomY

    // Create enemy group
    this.enemies = this.physics.add.group()
    
    // Create collectible group
    this.collectibles = this.physics.add.group()

    // Spawn enemies periodically
    this.time.addEvent({
      delay: 1500,
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true,
    })

    // Spawn collectibles periodically
    this.time.addEvent({
      delay: 2000,
      callback: this.spawnCollectible,
      callbackScope: this,
      loop: true,
    })

    // Collisions
    this.physics.add.overlap(
      this.player,
      this.enemies,
      this.hitEnemy,
      undefined,
      this
    )

    this.physics.add.overlap(
      this.player,
      this.collectibles,
      this.collectItem,
      undefined,
      this
    )

    // Touch/mouse input
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isGameOver) {
        this.targetX = pointer.x
        this.targetY = pointer.y
      }
    })

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.isGameOver) {
        this.targetX = pointer.x
        this.targetY = pointer.y
      }
    })

    // Register play again handler
    remix.onPlayAgain(() => {
      this.restartGame()
    })

    // Emit game started event
    this.events.emit('gameStarted')
  }

  update(): void {
    if (this.isGameOver) return

    // Smooth movement towards target
    const speed = 8
    const dx = this.targetX - this.player.x
    const dy = this.targetY - this.player.y
    
    this.player.x += dx / speed
    this.player.y += dy / speed

    // Clean up off-screen objects
    this.enemies.getChildren().forEach((enemy: Phaser.GameObjects.GameObject) => {
      const sprite = enemy as Phaser.Physics.Arcade.Sprite
      if (sprite.y > this.cameras.main.height + 50) {
        sprite.destroy()
      }
    })

    this.collectibles.getChildren().forEach((item: Phaser.GameObjects.GameObject) => {
      const sprite = item as Phaser.Physics.Arcade.Sprite
      if (sprite.y > this.cameras.main.height + 50) {
        sprite.destroy()
      }
    })
  }

  private spawnEnemy(): void {
    if (this.isGameOver) return

    const x = Phaser.Math.Between(50, this.cameras.main.width - 50)
    const enemy = this.enemies.create(x, -30, 'enemy') as Phaser.Physics.Arcade.Sprite
    enemy.setVelocityY(Phaser.Math.Between(150, 300))
  }

  private spawnCollectible(): void {
    if (this.isGameOver) return

    const x = Phaser.Math.Between(50, this.cameras.main.width - 50)
    const item = this.collectibles.create(x, -30, 'collectible') as Phaser.Physics.Arcade.Sprite
    item.setVelocityY(Phaser.Math.Between(100, 200))
  }

  private hitEnemy(): void {
    if (this.isGameOver) return

    this.isGameOver = true
    remix.haptic()
    
    // Flash player
    this.tweens.add({
      targets: this.player,
      alpha: 0,
      duration: 100,
      yoyo: true,
      repeat: 3,
    })

    // Stop all movement
    this.enemies.setVelocityY(0)
    this.collectibles.setVelocityY(0)

    // Report score to Remix
    remix.gameOver(this.score)

    // Emit game over event for UI
    this.events.emit('gameOver', this.score)
  }

  private collectItem(_player: Phaser.GameObjects.GameObject, item: Phaser.GameObjects.GameObject): void {
    const collectible = item as Phaser.Physics.Arcade.Sprite
    collectible.destroy()

    this.score += 10
    remix.haptic()

    // Emit score update for UI
    this.events.emit('scoreUpdate', this.score)
  }

  private restartGame(): void {
    this.scene.restart()
    this.events.emit('gameRestart')
  }

  // Public method to restart from UI
  public restart(): void {
    this.restartGame()
  }
}
