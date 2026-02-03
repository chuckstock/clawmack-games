import * as THREE from 'three'
import { RemixSDK } from './remix-sdk'

// Initialize Remix SDK
const remix = new RemixSDK()

// Game state
let score = 0
let isGameOver = false
let player: THREE.Mesh
let obstacles: THREE.Mesh[] = []
let collectibles: THREE.Mesh[] = []
let targetX = 0

// Scene setup
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x1a1a2e)
scene.fog = new THREE.Fog(0x1a1a2e, 10, 50)

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.set(0, 8, 12)
camera.lookAt(0, 0, 0)

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.getElementById('game-container')?.prepend(renderer.domElement)

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
directionalLight.position.set(5, 10, 5)
scene.add(directionalLight)

// Ground
const groundGeometry = new THREE.PlaneGeometry(20, 100)
const groundMaterial = new THREE.MeshStandardMaterial({ 
  color: 0x2d2d44,
  roughness: 0.8,
})
const ground = new THREE.Mesh(groundGeometry, groundMaterial)
ground.rotation.x = -Math.PI / 2
ground.position.y = 0
scene.add(ground)

// Lane lines
const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x4a4a6a })
for (let i = -2; i <= 2; i++) {
  const lineGeometry = new THREE.PlaneGeometry(0.1, 100)
  const line = new THREE.Mesh(lineGeometry, lineMaterial)
  line.rotation.x = -Math.PI / 2
  line.position.set(i * 2, 0.01, 0)
  scene.add(line)
}

// Player
const playerGeometry = new THREE.BoxGeometry(1, 1, 1.5)
const playerMaterial = new THREE.MeshStandardMaterial({ 
  color: 0x00ff88,
  emissive: 0x00ff88,
  emissiveIntensity: 0.3,
})
player = new THREE.Mesh(playerGeometry, playerMaterial)
player.position.set(0, 0.5, 8)
scene.add(player)

// UI Elements
const scoreEl = document.getElementById('score')!
const gameOverEl = document.getElementById('game-over')!
const finalScoreEl = document.getElementById('final-score')!

function updateScore(newScore: number): void {
  score = newScore
  scoreEl.textContent = `Score: ${score}`
}

function showGameOver(): void {
  finalScoreEl.textContent = `Score: ${score}`
  gameOverEl.classList.add('visible')
}

function hideGameOver(): void {
  gameOverEl.classList.remove('visible')
}

// Spawn obstacle
function spawnObstacle(): void {
  const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5)
  const material = new THREE.MeshStandardMaterial({ 
    color: 0xff4444,
    emissive: 0xff4444,
    emissiveIntensity: 0.2,
  })
  const obstacle = new THREE.Mesh(geometry, material)
  
  const lane = Math.floor(Math.random() * 5) - 2
  obstacle.position.set(lane * 2, 0.75, -40)
  
  scene.add(obstacle)
  obstacles.push(obstacle)
}

// Spawn collectible
function spawnCollectible(): void {
  const geometry = new THREE.SphereGeometry(0.4, 16, 16)
  const material = new THREE.MeshStandardMaterial({ 
    color: 0xffff00,
    emissive: 0xffff00,
    emissiveIntensity: 0.5,
  })
  const collectible = new THREE.Mesh(geometry, material)
  
  const lane = Math.floor(Math.random() * 5) - 2
  collectible.position.set(lane * 2, 1, -40)
  
  scene.add(collectible)
  collectibles.push(collectible)
}

// Collision detection
function checkCollisions(): void {
  const playerBox = new THREE.Box3().setFromObject(player)
  
  // Check obstacles
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obstacleBox = new THREE.Box3().setFromObject(obstacles[i])
    if (playerBox.intersectsBox(obstacleBox)) {
      gameOver()
      return
    }
  }
  
  // Check collectibles
  for (let i = collectibles.length - 1; i >= 0; i--) {
    const collectibleBox = new THREE.Box3().setFromObject(collectibles[i])
    if (playerBox.intersectsBox(collectibleBox)) {
      scene.remove(collectibles[i])
      collectibles.splice(i, 1)
      updateScore(score + 10)
      remix.haptic()
    }
  }
}

// Game over
function gameOver(): void {
  if (isGameOver) return
  
  isGameOver = true
  remix.haptic()
  remix.gameOver(score)
  showGameOver()
}

// Restart game
function restartGame(): void {
  // Remove all obstacles and collectibles
  obstacles.forEach(o => scene.remove(o))
  collectibles.forEach(c => scene.remove(c))
  obstacles = []
  collectibles = []
  
  // Reset state
  player.position.x = 0
  targetX = 0
  updateScore(0)
  isGameOver = false
  hideGameOver()
}

// Input handling
let touchStartX = 0

document.addEventListener('touchstart', (e) => {
  if (isGameOver) {
    restartGame()
    return
  }
  touchStartX = e.touches[0].clientX
})

document.addEventListener('touchmove', (e) => {
  if (isGameOver) return
  
  const touchX = e.touches[0].clientX
  const deltaX = (touchX - touchStartX) / window.innerWidth
  targetX = Math.max(-4, Math.min(4, targetX + deltaX * 10))
  touchStartX = touchX
})

document.addEventListener('click', () => {
  if (isGameOver) {
    restartGame()
  }
})

// Keyboard controls (for testing)
document.addEventListener('keydown', (e) => {
  if (isGameOver) {
    if (e.key === ' ' || e.key === 'Enter') restartGame()
    return
  }
  
  if (e.key === 'ArrowLeft' || e.key === 'a') {
    targetX = Math.max(-4, targetX - 2)
  } else if (e.key === 'ArrowRight' || e.key === 'd') {
    targetX = Math.min(4, targetX + 2)
  }
})

// Spawn timers
let lastObstacleTime = 0
let lastCollectibleTime = 0
const obstacleInterval = 1500
const collectibleInterval = 2000

// Animation loop
const clock = new THREE.Clock()

function animate(): void {
  requestAnimationFrame(animate)
  
  const delta = clock.getDelta()
  const elapsed = clock.getElapsedTime() * 1000
  
  if (!isGameOver) {
    // Move player towards target
    player.position.x += (targetX - player.position.x) * 0.1
    
    // Move obstacles and collectibles
    const moveSpeed = 15 * delta
    
    obstacles.forEach((obstacle, i) => {
      obstacle.position.z += moveSpeed
      if (obstacle.position.z > 15) {
        scene.remove(obstacle)
        obstacles.splice(i, 1)
      }
    })
    
    collectibles.forEach((collectible, i) => {
      collectible.position.z += moveSpeed
      collectible.rotation.y += delta * 3
      if (collectible.position.z > 15) {
        scene.remove(collectible)
        collectibles.splice(i, 1)
      }
    })
    
    // Spawn new objects
    if (elapsed - lastObstacleTime > obstacleInterval) {
      spawnObstacle()
      lastObstacleTime = elapsed
    }
    
    if (elapsed - lastCollectibleTime > collectibleInterval) {
      spawnCollectible()
      lastCollectibleTime = elapsed
    }
    
    // Check collisions
    checkCollisions()
    
    // Passive score
    updateScore(score + 1)
  }
  
  renderer.render(scene, camera)
}

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// Register Remix callbacks
remix.onPlayAgain(() => {
  restartGame()
})

// Start game
remix.init().then(() => {
  animate()
})
