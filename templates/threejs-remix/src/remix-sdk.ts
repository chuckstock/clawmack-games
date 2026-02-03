/**
 * Remix/Farcade SDK Wrapper
 * Handles all communication with the Remix platform
 */

interface FarcadeSDK {
  ready(): Promise<any>
  player: any
  gameState: any
  onPlayAgain(callback: () => void): void
  onToggleMute(callback: (data: { isMuted: boolean }) => void): void
  onPurchaseComplete(callback: (data: { success: boolean }) => void): void
  singlePlayer: {
    actions: {
      gameOver(data: { score: number }): void
      saveGameState(data: { gameState: Record<string, unknown> }): void
    }
  }
  hapticFeedback(): void
  hasItem(item: string): boolean
  purchase(data: { item: string }): Promise<{ success: boolean }>
}

declare global {
  interface Window {
    FarcadeSDK?: FarcadeSDK
  }
}

export class RemixSDK {
  private sdk: FarcadeSDK | null = null
  private _isReady = false
  private _isMuted = true
  private _player: any = null
  private _gameState: any = null

  private onPlayAgainCallback: (() => void) | null = null
  private onMuteChangeCallback: ((muted: boolean) => void) | null = null

  get isReady(): boolean { return this._isReady }
  get isMuted(): boolean { return this._isMuted }
  get player(): any { return this._player }
  get gameState(): any { return this._gameState }

  async init(): Promise<void> {
    if (window.FarcadeSDK) {
      this.sdk = window.FarcadeSDK
      await this.sdk.ready()
      
      this._player = this.sdk.player ?? null
      this._gameState = this.sdk.gameState ?? null
      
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
      console.log('[Remix] Running in standalone mode')
      this._isReady = true
      this._isMuted = false
    }
  }

  onPlayAgain(callback: () => void): void {
    this.onPlayAgainCallback = callback
  }

  onMuteChange(callback: (muted: boolean) => void): void {
    this.onMuteChangeCallback = callback
  }

  gameOver(score: number): void {
    if (this.sdk) {
      this.sdk.singlePlayer.actions.gameOver({ score })
      console.log(`[Remix] Game over: ${score}`)
    } else {
      console.log(`[Standalone] Game over: ${score}`)
    }
  }

  saveGameState(state: Record<string, unknown>): void {
    if (this.sdk) {
      this.sdk.singlePlayer.actions.saveGameState({ gameState: state })
    } else {
      localStorage.setItem('gameState', JSON.stringify(state))
    }
  }

  loadGameState(): Record<string, unknown> | null {
    if (this.sdk && this._gameState) {
      return this._gameState as Record<string, unknown>
    }
    const saved = localStorage.getItem('gameState')
    return saved ? JSON.parse(saved) : null
  }

  haptic(): void {
    if (this.sdk) {
      this.sdk.hapticFeedback()
    } else {
      navigator.vibrate?.(50)
    }
  }

  hasItem(itemId: string): boolean {
    return this.sdk?.hasItem(itemId) ?? false
  }

  async purchase(itemId: string): Promise<boolean> {
    if (this.sdk) {
      const result = await this.sdk.purchase({ item: itemId })
      return result.success
    }
    return false
  }
}
