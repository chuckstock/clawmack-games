import Phaser from 'phaser'
import { remix } from '../main'

export class UIScene extends Phaser.Scene {
  private scoreText!: Phaser.GameObjects.Text
  private gameOverContainer!: Phaser.GameObjects.Container
  private finalScoreText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'UIScene' })
  }

  create(): void {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Score display
    this.scoreText = this.add.text(20, 20, 'Score: 0', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    })

    // Game over UI (hidden initially)
    this.gameOverContainer = this.add.container(width / 2, height / 2)
    this.gameOverContainer.setVisible(false)

    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.7)
    
    const gameOverText = this.add.text(0, -100, 'GAME OVER', {
      fontFamily: 'Arial',
      fontSize: '64px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 6,
    })
    gameOverText.setOrigin(0.5)

    this.finalScoreText = this.add.text(0, 0, 'Score: 0', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff',
    })
    this.finalScoreText.setOrigin(0.5)

    const playAgainText = this.add.text(0, 100, 'Tap to Play Again', {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#00ff00',
    })
    playAgainText.setOrigin(0.5)

    // Pulsing animation for play again text
    this.tweens.add({
      targets: playAgainText,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1,
    })

    this.gameOverContainer.add([overlay, gameOverText, this.finalScoreText, playAgainText])

    // Listen for game events
    const gameScene = this.scene.get('GameScene')
    
    gameScene.events.on('scoreUpdate', (score: number) => {
      this.scoreText.setText(`Score: ${score}`)
    })

    gameScene.events.on('gameOver', (score: number) => {
      this.finalScoreText.setText(`Score: ${score}`)
      this.gameOverContainer.setVisible(true)
    })

    gameScene.events.on('gameStarted', () => {
      this.scoreText.setText('Score: 0')
      this.gameOverContainer.setVisible(false)
    })

    gameScene.events.on('gameRestart', () => {
      this.gameOverContainer.setVisible(false)
      this.scoreText.setText('Score: 0')
    })

    // Tap to restart (only when game over is visible)
    this.input.on('pointerdown', () => {
      if (this.gameOverContainer.visible) {
        const game = this.scene.get('GameScene') as any
        game.restart()
      }
    })

    // Mute state handling
    remix.onMuteChange((muted) => {
      // Handle sound muting here
      this.sound.mute = muted
    })
  }
}
