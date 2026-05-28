import * as THREE from 'three'

let helpers = []
let labelDivs = []
let fpsEl, stateEl, posEl
let frameCount = 0, fpsAccum = 0, lastFpsTime = performance.now()

export function initDebug(scene, enabled) {
  if (!enabled) return
  fpsEl   = document.getElementById('debug-fps')
  stateEl = document.getElementById('debug-state')
  posEl   = document.getElementById('debug-pos')
  document.getElementById('debug-overlay').classList.remove('hidden')

  // Axes helper
  scene.add(new THREE.AxesHelper(3))
}

export function addEntityHelper(scene, entity, color = 0x00ff00) {
  if (!fpsEl) return
  const geo  = new THREE.BoxGeometry(entity.colliderW, entity.colliderH, entity.colliderD)
  const mat  = new THREE.MeshBasicMaterial({ color, wireframe: true })
  const mesh = new THREE.Mesh(geo, mat)
  entity._debugBox = mesh
  scene.add(mesh)
  helpers.push({ entity, mesh })
}

export function updateDebug(player, enemies, dt) {
  if (!fpsEl) return

  // FPS
  frameCount++
  fpsAccum += dt
  if (fpsAccum >= 0.5) {
    const fps = Math.round(frameCount / fpsAccum)
    fpsEl.textContent = `FPS: ${fps}`
    fpsEl.style.color = fps < 30 ? '#FF4444' : fps < 50 ? '#FFAA00' : '#00FF00'
    frameCount = 0
    fpsAccum = 0
  }

  // State
  if (stateEl) stateEl.textContent = `STATE: ${player.state}`
  if (posEl)   posEl.textContent   = `POS: ${player.position.x.toFixed(1)}, ${player.position.y.toFixed(1)}, ${player.position.z.toFixed(1)}`

  // Move debug boxes
  for (const { entity, mesh } of helpers) {
    mesh.position.copy(entity.position)
  }
}
