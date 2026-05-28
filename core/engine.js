import * as THREE from 'three'
import { clamp, lerp } from '../utils/math.js'

export let scene, camera, renderer

export function initEngine(canvas) {
  scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x87CEEB, 30, 80)

  camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 200)
  camera.position.set(0, 6, 12)

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(canvas.clientWidth, canvas.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setClearColor(0x87CEEB)

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.7)
  scene.add(ambient)

  const sun = new THREE.DirectionalLight(0xFFF5E0, 1.2)
  sun.position.set(15, 25, 10)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.near = 0.5
  sun.shadow.camera.far = 120
  sun.shadow.camera.left = -40
  sun.shadow.camera.right = 40
  sun.shadow.camera.top = 40
  sun.shadow.camera.bottom = -40
  sun.shadow.bias = -0.001
  scene.add(sun)

  window.addEventListener('resize', onResize)
  onResize()
}

function onResize() {
  const w = window.innerWidth, h = window.innerHeight
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
}

// Orbital camera state
const orbitState = {
  theta: 0,       // horizontal angle
  phi: 0.4,       // vertical angle
  radius: 11,
  targetTheta: 0,
  targetPhi: 0.4,
  isDragging: false,
  lastX: 0,
  lastY: 0,
}

export function initOrbitControls(canvas) {
  canvas.addEventListener('mousedown', e => {
    orbitState.isDragging = true
    orbitState.lastX = e.clientX
    orbitState.lastY = e.clientY
  })
  window.addEventListener('mouseup', () => { orbitState.isDragging = false })
  window.addEventListener('mousemove', e => {
    if (!orbitState.isDragging) return
    const dx = e.clientX - orbitState.lastX
    const dy = e.clientY - orbitState.lastY
    orbitState.lastX = e.clientX
    orbitState.lastY = e.clientY
    orbitState.targetTheta -= dx * 0.008
    orbitState.targetPhi    = clamp(orbitState.targetPhi - dy * 0.006, 0.1, 1.1)
  })
  canvas.addEventListener('wheel', e => {
    orbitState.radius = clamp(orbitState.radius + e.deltaY * 0.02, 5, 20)
  }, { passive: true })
}

export function updateCamera(targetPos, dt) {
  orbitState.theta = lerp(orbitState.theta, orbitState.targetTheta, 1 - Math.exp(-10 * dt))
  orbitState.phi   = lerp(orbitState.phi,   orbitState.targetPhi,   1 - Math.exp(-10 * dt))

  const { theta, phi, radius } = orbitState
  const x = targetPos.x + radius * Math.sin(theta) * Math.cos(phi)
  const y = targetPos.y + radius * Math.sin(phi) + 1
  const z = targetPos.z + radius * Math.cos(theta) * Math.cos(phi)

  camera.position.lerp(new THREE.Vector3(x, y, z), 1 - Math.exp(-8 * dt))
  camera.lookAt(targetPos.x, targetPos.y + 0.8, targetPos.z)
}

export function getCameraForward() {
  // Horizontal forward direction of camera (for player movement)
  const dir = new THREE.Vector3()
  camera.getWorldDirection(dir)
  dir.y = 0
  dir.normalize()
  return dir
}

export function getCameraTheta() { return orbitState.theta }
