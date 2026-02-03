# Phaser.js + Remix Template

A ready-to-ship game template for Phaser.js with Remix/Farcade SDK integration.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
├── src/
│   ├── main.ts           # Game entry point + Remix init
│   ├── remix-sdk.ts      # Remix SDK wrapper
│   └── scenes/
│       ├── BootScene.ts  # Asset loading
│       ├── GameScene.ts  # Main game logic
│       └── UIScene.ts    # UI overlay
├── public/
│   └── assets/           # Game assets (images, audio)
├── index.html
└── package.json
```

## Remix SDK Integration

The template includes a wrapper (`remix-sdk.ts`) that handles:

- **Score reporting**: `remix.gameOver(score)` - Call when game ends
- **Game state persistence**: `remix.saveGameState(state)` / `remix.loadGameState()`
- **Haptic feedback**: `remix.haptic()` - Trigger on impacts/collectibles
- **Mute handling**: `remix.onMuteChange(callback)` - Respond to platform mute
- **Play again**: `remix.onPlayAgain(callback)` - Handle replay requests
- **In-app purchases**: `remix.purchase(itemId)` / `remix.hasItem(itemId)`

### Standalone Mode

When running locally (not inside Remix), the SDK automatically falls back to:
- Console logging for game over/scores
- localStorage for game state persistence
- navigator.vibrate for haptics

## Customization Checklist

1. **Replace placeholder assets** in `BootScene.ts`
2. **Implement your game logic** in `GameScene.ts`
3. **Adjust game dimensions** in `main.ts` (default: 720x1280 portrait)
4. **Add your scenes** to the scene array in `main.ts`
5. **Configure physics** as needed (default: arcade, no gravity)

## Deployment to Remix

1. Run `npm run build`
2. Upload the `dist/` folder to Remix
3. The SDK script tag is automatically injected by Remix

## Mobile Optimization

- Touch input enabled by default
- Viewport configured for mobile
- Scale mode: FIT with center alignment
- Touch-action: none (prevents browser gestures)

## Tips

- Call `remix.haptic()` on meaningful interactions
- Report scores immediately on game over
- Handle `onPlayAgain` to reset state cleanly
- Test mute functionality before publishing
