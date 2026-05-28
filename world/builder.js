import * as THREE from 'three'
import { AABB } from '../utils/math.js'

// Shared materials (created once)
const mats = {}
function toon(hex, opts = {}) {
  const key = `${hex}_${JSON.stringify(opts)}`
  if (!mats[key]) mats[key] = new THREE.MeshToonMaterial({ color: hex, ...opts })
  return mats[key]
}

// ── Platforms ─────────────────────────────────────────────────────────────────
export function buildPlatforms(scene, platformDefs) {
  const platforms = []

  for (const def of platformDefs) {
    const color = def.type === 'ground' ? 0x3DAE2B : def.type === 'moving' ? 0x7B2FBE : 0x5D4037
    const group = new THREE.Group()

    // Main slab
    const geo  = new THREE.BoxGeometry(def.w, def.h, def.d)
    const mesh = new THREE.Mesh(geo, toon(color))
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)

    // Top stripe (grass / decoration)
    const topGeo  = new THREE.BoxGeometry(def.w, 0.12, def.d)
    const topMesh = new THREE.Mesh(topGeo, toon(def.type === 'ground' ? 0x5CC43A : 0x8D6E63))
    topMesh.position.y = def.h / 2 + 0.04
    group.add(topMesh)

    // def.y = top surface of platform; mesh center is at def.y - def.h/2
    const meshCY = def.y - def.h / 2
    group.position.set(def.x, meshCY, def.z)
    scene.add(group)

    const platObj = {
      mesh: group,
      active: true,
      position: new THREE.Vector3(def.x, meshCY, def.z),
      aabb: AABB.fromCenterSize(def.x, meshCY, def.z, def.w, def.h, def.d),
      velocity: null,
      _def: def,
      _baseY: meshCY,
      _baseX: def.x,
      _t: Math.random() * Math.PI * 2,
    }
    platforms.push(platObj)
  }

  return platforms
}

export function updatePlatforms(platforms, dt) {
  for (const p of platforms) {
    if (!p._def.type === 'moving') continue
    const def = p._def
    if (def.type !== 'moving') continue

    p._t += dt * def.speed

    if (def.movingAxis === 'y') {
      const newY = p._baseY + Math.sin(p._t) * def.range
      const vel  = (newY - p.position.y) / dt
      p.velocity = new THREE.Vector3(0, vel, 0)
      p.position.y = newY
      p.mesh.position.y = newY
      p.aabb.minY = newY - def.h / 2
      p.aabb.maxY = newY + def.h / 2
    } else if (def.movingAxis === 'x') {
      const newX = p._baseX + Math.sin(p._t) * def.range
      p.velocity = new THREE.Vector3((newX - p.position.x) / dt, 0, 0)
      p.position.x = newX
      p.mesh.position.x = newX
      p.aabb.minX = newX - def.w / 2
      p.aabb.maxX = newX + def.w / 2
    }
  }
}

// ── Decorations ───────────────────────────────────────────────────────────────
export function buildDecorations(scene, decs) {
  for (const dec of decs) {
    let group
    if (dec.type === 'tree')     group = makeTree()
    else if (dec.type === 'mushroom') group = makeMushroom()
    else if (dec.type === 'cloud')    group = makeCloud()
    if (group) {
      group.position.set(dec.x, dec.y, dec.z)
      scene.add(group)
    }
  }
}

function makeTree() {
  const g = new THREE.Group()
  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 1.5, 7),
    toon(0x6D4C41)
  )
  trunk.position.y = 0.75
  trunk.castShadow = true
  g.add(trunk)
  // Foliage layers
  const colors = [0x2E7D32, 0x388E3C, 0x43A047]
  for (let i = 0; i < 3; i++) {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.8 - i * 0.15, 7, 6),
      toon(colors[i])
    )
    ball.position.y = 1.7 + i * 0.5
    ball.castShadow = true
    g.add(ball)
  }
  return g
}

function makeMushroom() {
  const g = new THREE.Group()
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.8, 8),
    toon(0xF5F5F5)
  )
  stem.position.y = 0.4
  g.add(stem)

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 8, 6),
    toon(0xE53935)
  )
  cap.scale.y = 0.65
  cap.position.y = 0.95
  cap.castShadow = true
  g.add(cap)

  // White spots
  for (let i = 0; i < 4; i++) {
    const spot = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 5, 4),
      toon(0xFFFFFF)
    )
    const a = (i / 4) * Math.PI * 2
    spot.position.set(Math.cos(a) * 0.28, 0.95, Math.sin(a) * 0.2)
    g.add(spot)
  }
  return g
}

function makeCloud() {
  const g = new THREE.Group()
  const parts = [
    [0, 0, 0, 0.9],
    [-0.7, -0.1, 0, 0.65],
    [0.7, -0.1, 0, 0.65],
    [0, 0.35, 0, 0.6],
  ]
  for (const [x, y, z, r] of parts) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(r, 8, 6),
      toon(0xECEFF1)
    )
    mesh.position.set(x, y, z)
    g.add(mesh)
  }
  return g
}

// ── Checkpoints ───────────────────────────────────────────────────────────────
export function buildCheckpoints(scene, cpDefs) {
  return cpDefs.map(def => {
    const geo  = new THREE.TorusGeometry(0.6, 0.1, 8, 24)
    const mat  = new THREE.MeshToonMaterial({ color: 0x888888 })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.x = Math.PI / 2
    mesh.position.set(def.x, def.y, def.z)
    mesh.castShadow = true
    scene.add(mesh)

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2, 6),
      new THREE.MeshToonMaterial({ color: 0xAAAAAA })
    )
    pole.position.set(def.x, def.y - 0.9, def.z)
    scene.add(pole)

    return {
      mesh, mat,
      position: new THREE.Vector3(def.x, def.y, def.z),
      activated: false,
      _t: 0,
      activate() {
        this.activated = true
        this.mat.color.setHex(0xFFD700)
        this.mat.emissive = new THREE.Color(0xFFAA00)
        this.mat.emissiveIntensity = 0.4
      },
      update(dt) {
        if (this.activated) {
          this._t += dt
          this.mesh.rotation.z += dt * 2
        }
      }
    }
  })
}

// ── Goal Star ─────────────────────────────────────────────────────────────────
export function buildGoal(scene, def) {
  const group = new THREE.Group()

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.6, 0),
    new THREE.MeshToonMaterial({ color: 0xFFD700, emissive: 0xFFAA00, emissiveIntensity: 0.5 })
  )
  star.castShadow = true
  group.add(star)

  // Glow ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.05, 8, 32),
    new THREE.MeshToonMaterial({ color: 0xFFFF99 })
  )
  group.add(ring)

  group.position.set(def.x, def.y, def.z)
  scene.add(group)

  return {
    mesh: group,
    position: new THREE.Vector3(def.x, def.y, def.z),
    reached: false,
    _t: 0,
    update(dt) {
      this._t += dt
      group.rotation.y += dt * 1.5
      star.rotation.x += dt * 0.8
      group.position.y = def.y + Math.sin(this._t * 2) * 0.2
      this.position.y  = group.position.y
    }
  }
}

// ── Sky gradient background ───────────────────────────────────────────────────
export function buildSky(renderer) {
  renderer.setClearColor(0x87CEEB)
  document.body.style.background = 'linear-gradient(180deg, #1B6FDE 0%, #87CEEB 60%, #B2EBF2 100%)'
}
