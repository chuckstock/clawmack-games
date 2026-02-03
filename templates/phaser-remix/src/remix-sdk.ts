/**
 * Remix/Farcade SDK Wrapper
 * Handles all communication with the Remix platform
 */

import type { FarcadeSDK, GameState, Player } from '@farcade/game-sdk'

declare global {
  interface Window {
    FarcadeSDK?: FarcadeSDK
  }
}

export class RemixSDK {
  private sdk: FarcadeSDK | null = null
  private _isReady = false
  private _isMuted = true
  private _player: Player | null = null
  private _gameState: GameState | null = null

  // Event callbacks
  private onPlayAgainCallback: (() => void) | null = null
  private onMuteChangeCallback: ((muted: boolean) => void) | null = null

  get isReady(): boolean {
    return this._isReady
  }

  get isMuted(): boolean {
    return this._isMuted
  }

  get player(): Player | null {
    return this._player
  }

  get gameState(): GameState | null {
    return this._gameState
  }

  /**
   * Initialize the SDK - call this before starting the game
   */
  async init(): Promise<void> {
    // Check if running inside Remix
    if (window.FarcadeSDK) {
      this.sdk = window.FarcadeSDK
      await this.sdk.ready()
      
      this._player = this.sdk.player ?? null
      this._gameState = this.sdk.gameState ?? null
      
      // Set up event listeners
      this.sdk.onPlayAgain(() => {
        this.onPlayAgainCallback?.()
      })

      this.sdk.onToggleMute((data) => {
        this._isMuted = data.isMuted
        this.onMuteChangeCallback?.(data.isMuted)
      })

      this._isReady = true
      console.log('[Remix] SDK initialized')
    } else {
      // Running standalone - mock the SDK for development
      console.log('[Remix] Running in standalone mode')
      this._isReady = true
      this._isMuted = false
    }
  }

  /**
   * Register callback for play again event
   */
  onPlayAgain(callback: () => void): void {
    this.onPlayAgainCallback = callback
  }

  /**
   * Register callback for mute state changes
   */
  onMuteChange(callback: (muted: boolean) => void): void {
    this.onMuteChangeCallback = callback
  }

  /**
   * Report game over with final score
   */
  gameOver(score: number): void {
    if (this.sdk) {
      this.sdk.singlePlayer.actions.gameOver({ score })
      console.log(`[Remix] Game over reported: ${score}`)
    } else {
      console.log(`[Standalone] Game over: ${score}`)
    }
  }

  /**
   * Save game state for persistence
   */
  saveGameState(state: Record<string, unknown>): void {
    if (this.sdk) {
      this.sdk.singlePlayer.actions.saveGameState({ gameState: state })
      console.log('[Remix] Game state saved')
    } else {
      // Standalone: save to localStorage
      localStorage.setItem('gameState', JSON.stringify(state))
      console.log('[Standalone] Game state saved to localStorage')
    }
  }

  /**
   * Load saved game state
   */
  loadGameState(): Record<string, unknown> | null {
    if (this.sdk && this._gameState) {
      return this._gameState as Record<string, unknown>
    }
    // Standalone: load from localStorage
    const saved = localStorage.getItem('gameState')
    return saved ? JSON.parse(saved) : null
  }

  /**
   * Trigger haptic feedback
   */
  haptic(): void {
    if (this.sdk) {
      this.sdk.hapticFeedback()
    } else {
      // Standalone: try navigator vibrate
      navigator.vibrate?.(50)
    }
  }

  /**
   * Check if player has purchased an item
   */
  hasItem(itemId: string): boolean {
    return this.sdk?.hasItem(itemId) ?? false
  }

  /**
   * Initiate a purchase
   */
  async purchase(itemId: string): Promise<boolean> {
    if (this.sdk) {
      const result = await this.sdk.purchase({ item: itemId })
      return result.success
    }
    console.log(`[Standalone] Purchase attempted: ${itemId}`)
    return false
  }
}
