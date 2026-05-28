import * as THREE from 'three'
import { initEngine, scene, camera, renderer, initOrbitControls, updateCamera } from './core/engine.js'
import { input }          from './core/input.js'
import { resolvePlatforms, resolveEnemies, resolveItems, resolveCheckpoints, resolveGoal } from './core/physics.js'
import { initDebug, addEntityHelper, updateDebug } from './core/debug.js'
import { buildPlatforms, buildDecorations, buildCheckpoints, buildGoal, buildSky, updatePlatforms } from './world/builder.js'
import { LEVEL_1_1 }      from './world/level.js'
import { Player }         from './entities/player.js'
import { Enemy }          from './entities/enemy.js'
import { Item }           from './entities/items.js'
import { initHUD, showHUD, hideHUD, updateHUD } from './ui/hud.js'
import { initScreens, showScreen, hideAllScreens, showGameOver, showVictory } from './ui/screens.js'
import { spawnScorePopup, spawnFlash, spawnCheckpointBanner, spawnItemBanner } from './ui/particles.js'
import { logger }         from './utils/logger.js'

// ── Debug mode ────────────────────────────────────────────────────────────────
const DEBUG = new URLSearchParams(location.search).get('debug') === 'true'

// ── Game state ────────────────────────────────────────────────────────────────
const GameState = {
  phase: 'title',   // title | playing | paused | gameover | victory
  timeLeft: LEVEL_1_1.timeLimit,
}

// ── Entities ──────────────────────────────────────────────────────────────────
let player, platforms, enemies, items, checkpoints, goalObj

// ── Boot ──────────────────────────────────────────────────────────────────────
async function boot() {
  const canvas = document.getElementById('game-canvas')
  initEngine(canvas)
  initOrbitControls(canvas)
  buildSky(renderer)
  initHUD()
  initDebug(scene, DEBUG)

  initScreens({
    onPlay:    startGame,
    onResume:  resumeGame,
    onRestart: restartGame,
    onMenu:    goToMenu,
  })

  showScreen('title')
  logger.log('Boot complete. DEBUG =', DEBUG)

  // Start render loop immediately (shows behind title screen)
  requestAnimationFrame(loop)
}

// ── Load level ────────────────────────────────────────────────────────────────
function loadLevel() {
  // Clear previous objects if any
  while (scene.children.length > 0) scene.remove(scene.children[0])

  // Re-add lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.7)
  scene.add(ambient)
  const sun = new THREE.DirectionalLight(0xFFF5E0, 1.2)
  sun.position.set(15, 25, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -60; sun.shadow.camera.right = 60
  sun.shadow.camera.top  =  40; sun.shadow.camera.bottom = -40
  sun.shadow.camera.far  = 150
  sun.shadow.bias = -0.001
  scene.add(sun)

  // Build world
  platforms   = buildPlatforms(scene, LEVEL_1_1.platforms)
  buildDecorations(scene, LEVEL_1_1.decorations)
  checkpoints = buildCheckpoints(scene, LEVEL_1_1.checkpoints)
  goalObj     = buildGoal(scene, LEVEL_1_1.goal)

  // Player
  player = new Player()
  const start = LEVEL_1_1.playerStart
  player.position.set(start.x, start.y, start.z)
  player.setRespawnPoint(player.position.clone())
  player.setCallbacks({
    onDeath: onPlayerDeath,
    onScore: (val, pos) => {
      if (camera) spawnScorePopup(pos, val, camera, renderer.domElement)
    }
  })
  scene.add(player.mesh)

  if (DEBUG) addEntityHelper(scene, player, 0x00ff00)

  // Enemies
  enemies = LEVEL_1_1.enemies.map(def => {
    const e = new Enemy(def.x, def.y, def.z, def.wpOffset)
    scene.add(e.mesh)
    if (DEBUG) addEntityHelper(scene, e, 0xff0000)
    return e
  })

  // Items
  items = LEVEL_1_1.items.map(def => {
    const item = new Item(def.x, def.y, def.z, def.type)
    scene.add(item.mesh)
    return item
  })

  GameState.timeLeft = LEVEL_1_1.timeLimit

  logger.log('Level loaded:', LEVEL_1_1.name)
}

// ── Game flow ─────────────────────────────────────────────────────────────────
function startGame() {
  loadLevel()
  GameState.phase = 'playing'
  hideAllScreens()
  showHUD()
  logger.log('Game started')
}

function resumeGame() {
  GameState.phase = 'playing'
  showScreen(null)
}

function restartGame() {
  loadLevel()
  GameState.phase = 'playing'
  hideAllScreens()
  showHUD()
}

function goToMenu() {
  GameState.phase = 'title'
  hideHUD()
  showScreen('title')
}

function onPlayerDeath() {
  GameState.phase = 'gameover'
  spawnFlash('rgba(255,0,0,0.5)')
  setTimeout(() => {
    hideHUD()
    showGameOver(player.score)
  }, 800)
}

function onVictory() {
  GameState.phase = 'victory'
  spawnFlash('rgba(255,215,0,0.4)')
  setTimeout(() => {
    hideHUD()
    showVictory(player.score)
  }, 1000)
}

function onItemCollected(item) {
  switch (item.type) {
    case 'coin':
      player.coins++
      player.addScore(50)
      if (player.coins >= 100) { player.coins = 0; player.lives = Math.min(player.lives + 1, 6) }
      break
    case 'star':
      player.activatePowerUp('star')
      player.addScore(500)
      spawnItemBanner('⭐ ESTRELA! INVENCÍVEL!')
      spawnFlash('rgba(255,215,0,0.3)')
      break
    case 'feather':
      player.activatePowerUp('feather')
      player.addScore(300)
      spawnItemBanner('🪶 PENA! PULO DUPLO!')
      break
    case 'fruit':
      player.lives = Math.min(player.lives + 1, 6)
      player.addScore(1000)
      spawnItemBanner('🥭 MAIS UMA VIDA!')
      spawnFlash('rgba(255,100,0,0.25)')
      break
  }
}

function onCheckpointActivated(cp) {
  player.setRespawnPoint(cp.position)
  spawnCheckpointBanner()
  logger.log('Checkpoint activated at', cp.position)
}

// ── Main loop ─────────────────────────────────────────────────────────────────
let lastTime = performance.now()

function loop(timestamp) {
  requestAnimationFrame(loop)

  const rawDt = (timestamp - lastTime) / 1000
  lastTime = timestamp
  const dt = Math.min(rawDt, 0.05)  // cap at 50ms

  // Always drain the input queue (prevents stale events when unpausing)
  input.update()

  if (GameState.phase === 'playing') {
    // Pause toggle
    if (input.pause) {
      GameState.phase = 'paused'
      showScreen('pause')
      return
    }

    // Timer
    GameState.timeLeft -= dt
    if (GameState.timeLeft <= 0) {
      GameState.timeLeft = 0
      player.takeDamage()
    }

    // Update entities
    player.update(dt, input, platforms)
    for (const e of enemies) e.update(dt, player.position, platforms)
    for (const item of items) item.update(dt)
    for (const cp of checkpoints) cp.update(dt)
    goalObj.update(dt)
    updatePlatforms(platforms, dt)

    // Physics
    resolvePlatforms(player, platforms)
    resolveEnemies(player, enemies)
    resolveItems(player, items, onItemCollected)
    resolveCheckpoints(player, checkpoints, onCheckpointActivated)
    resolveGoal(player, goalObj, onVictory)

    // Camera
    updateCamera(player.position, dt)

    // HUD
    updateHUD(player, GameState.timeLeft)

    // Debug
    if (DEBUG) updateDebug(player, enemies, dt)

    // Screen flash when player loses a life
    if (player._lastHP !== undefined && player._lastHP > player.lives) {
      spawnFlash()
    }
    player._lastHP = player.lives
  }

  renderer.render(scene, camera)
}

// ── Pause on Escape even during paused state ──────────────────────────────────
window.addEventListener('keydown', e => {
  if (e.code === 'Escape' && GameState.phase === 'paused') {
    // handled via btn-resume, but also allow Esc to resume
  }
})

boot().catch(err => logger.error('Boot failed:', err))
