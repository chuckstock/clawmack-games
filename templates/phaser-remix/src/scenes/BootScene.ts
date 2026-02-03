import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    // Create loading bar
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    const progressBar = this.add.graphics()
    const progressBox = this.add.graphics()
    progressBox.fillStyle(0x222222, 0.8)
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50)

    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#ffffff',
    })
    loadingText.setOrigin(0.5, 0.5)

    // Loading progress
    this.load.on('progress', (value: number) => {
      progressBar.clear()
      progressBar.fillStyle(0x00ff00, 1)
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30)
    })

    this.load.on('complete', () => {
      progressBar.destroy()
      progressBox.destroy()
      loadingText.destroy()
    })

    // ============================================
    // LOAD YOUR ASSETS HERE
    // ============================================
    // this.load.image('player', 'assets/player.png')
    // this.load.spritesheet('explosion', 'assets/explosion.png', { frameWidth: 64, frameHeight: 64 })
    // this.load.audio('bgm', 'assets/music.mp3')
    
    // Placeholder assets (remove in production)
    this.createPlaceholderAssets()
  }

  create(): void {
    this.scene.start('GameScene')
    this.scene.start('UIScene')
  }

  private createPlaceholderAssets(): void {
    // Generate placeholder graphics for development
    const graphics = this.add.graphics()
    
    // Player placeholder (32x32 green square)
    graphics.fillStyle(0x00ff00)
    graphics.fillRect(0, 0, 32, 32)
    graphics.generateTexture('player', 32, 32)
    
    // Enemy placeholder (32x32 red square)
    graphics.clear()
    graphics.fillStyle(0xff0000)
    graphics.fillRect(0, 0, 32, 32)
    graphics.generateTexture('enemy', 32, 32)
    
    // Collectible placeholder (16x16 yellow circle)
    graphics.clear()
    graphics.fillStyle(0xffff00)
    graphics.fillCircle(8, 8, 8)
    graphics.generateTexture('collectible', 16, 16)
    
    // Bullet placeholder (8x8 white circle)
    graphics.clear()
    graphics.fillStyle(0xffffff)
    graphics.fillCircle(4, 4, 4)
    graphics.generateTexture('bullet', 8, 8)
    
    graphics.destroy()
  }
}
