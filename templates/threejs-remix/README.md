# Three.js + Remix Template

A ready-to-ship 3D game template for Three.js with Remix/Farcade SDK integration.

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
│   ├── main.ts           # Game entry point + all game logic
│   └── remix-sdk.ts      # Remix SDK wrapper
├── public/
│   └── assets/           # 3D models, textures
├── index.html            # HTML + UI overlay
└── package.json
```

## Game Template

The template includes a basic **endless runner** style game:

- Player moves left/right on a 5-lane track
- Avoid red obstacles
- Collect yellow orbs for points
- Touch controls: swipe left/right
- Keyboard: Arrow keys or A/D

## Remix SDK Integration

Same as the Phaser template - see `remix-sdk.ts` for:

- `remix.gameOver(score)` - Report final score
- `remix.saveGameState(state)` / `remix.loadGameState()` - Persistence
- `remix.haptic()` - Vibration feedback
- `remix.onPlayAgain(callback)` - Handle replay
- `remix.onMuteChange(callback)` - Handle mute state

## Customization Guide

### Change the player
```typescript
// Replace the box with your own model
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'

const loader = new GLTFLoader()
loader.load('assets/player.glb', (gltf) => {
  player = gltf.scene
  scene.add(player)
})
```

### Add more obstacle types
```typescript
function spawnObstacle(): void {
  // Randomize geometry
  const geometries = [
    new THREE.BoxGeometry(1.5, 1.5, 1.5),
    new THREE.ConeGeometry(0.8, 2, 8),
    new THREE.CylinderGeometry(0.5, 0.5, 2, 16),
  ]
  const geometry = geometries[Math.floor(Math.random() * geometries.length)]
  // ...
}
```

### Adjust difficulty over time
```typescript
// In animate loop
const difficulty = Math.min(2, 1 + score / 1000)
const moveSpeed = 15 * delta * difficulty
```

## Performance Tips

- Use `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` (already set)
- Keep geometry simple - mobile GPUs are limited
- Use instanced meshes for many similar objects
- Limit draw calls by combining geometries
- Use fog to hide far clipping

## Deployment to Remix

1. Run `npm run build`
2. Upload the `dist/` folder to Remix
3. Test on mobile devices before publishing

## Mobile Controls

- **Touch drag**: Move left/right
- **Tap (when game over)**: Restart

The template handles touch events and normalizes them across devices.
