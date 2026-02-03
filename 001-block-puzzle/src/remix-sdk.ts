/**
 * Remix/Farcade SDK Wrapper
 */

interface FarcadeSDK {
  ready(): Promise<any>
  player: any
  gameState: any
  onPlayAgain(callback: () => void): void
  onToggleMute(callback: (data: { isMuted: boolean }) => void): void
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

  private onPlayAgainCallback: (() => void) | null = null
  private onMuteChangeCallback: ((muted: boolean) => void) | null = null

  get isReady(): boolean { return this._isReady }
  get isMuted(): boolean { return this._isMuted }

  async init(): Promise<void> {
    if (window.FarcadeSDK) {
      this.sdk = window.FarcadeSDK
      await this.sdk.ready()
      
      this.sdk.onPlayAgain(() => this.onPlayAgainCallback?.())
      this.sdk.onToggleMute((data) => {
        this._isMuted = data.isMuted
        this.onMuteChangeCallback?.(data.isMuted)
      })

      this._isReady = true
      console.log('[Remix] SDK initialized')
    } else {
      console.log('[Remix] Standalone mode')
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
    }
    console.log(`[Game Over] Score: ${score}`)
  }

  saveGameState(state: Record<string, unknown>): void {
    if (this.sdk) {
      this.sdk.singlePlayer.actions.saveGameState({ gameState: state })
    } else {
      localStorage.setItem('blockPuzzle_state', JSON.stringify(state))
    }
  }

  loadGameState(): Record<string, unknown> | null {
    if (this.sdk?.gameState) return this.sdk.gameState
    const saved = localStorage.getItem('blockPuzzle_state')
    return saved ? JSON.parse(saved) : null
  }

  haptic(): void {
    if (this.sdk) {
      this.sdk.hapticFeedback()
    } else {
      navigator.vibrate?.(30)
    }
  }
}

export const remix = new RemixSDK()
